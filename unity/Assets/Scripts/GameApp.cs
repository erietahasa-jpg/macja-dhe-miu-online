// Ndërton gjithë lojën me kod kur niset aplikacioni: nuk ka nevojë të vendosësh asgjë në skenë.
using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.EventSystems;
using UnityEngine.UI;

namespace AlmostCaught
{
    public class GameApp : MonoBehaviour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot() { var g = new GameObject("AlmostCaught"); DontDestroyOnLoad(g); g.AddComponent<GameApp>(); }

        static readonly Color Ink = Hex(0x20193f), Cheese = Hex(0xffc93c), Paper = Hex(0xfff8e6), Red = Hex(0xa51d35);
        static readonly Color[] WorldBg = { Hex(0x17474f), Hex(0x164526), Hex(0x130f25), Hex(0x22304a), Hex(0x4a1522) }, WorldTop = { Hex(0x2f8a94), Hex(0x2f8148), Hex(0x352e55), Hex(0x4d6183), Hex(0xa13a4c) };
        static Color Hex(int v) { return new Color32((byte)(v >> 16), (byte)(v >> 8), (byte)v, 255); }

        LevelData[] levels; GameEngine game; int current; bool paused; float endTimer, shake;
        Camera cam; Sfx sfx; Font font; Sprite rounded; RectTransform root, screen, dialog, backdrop; Text hudLevel, hudCheese, sayText; Image[] hudLives; Action onBack;
        readonly Dictionary<string, Sprite> cache = new Dictionary<string, Sprite>();
        Transform world; SpriteRenderer mouseR, exitR, darkR; readonly List<SpriteRenderer> catR = new List<SpriteRenderer>(), eyesR = new List<SpriteRenderer>();
        readonly Dictionary<int, SpriteRenderer> itemR = new Dictionary<int, SpriteRenderer>(), gateR = new Dictionary<int, SpriteRenderer>();
        Vector2 anchor; bool swiping; Rect lastSafe;

        // ---------- Ruajtja
        static int Stars(int i) { return PlayerPrefs.GetInt("stars" + i, 0); }
        static bool Opt(string k) { return PlayerPrefs.GetInt(k, 1) == 1; }
        static void SetOpt(string k, bool v) { PlayerPrefs.SetInt(k, v ? 1 : 0); PlayerPrefs.Save(); }

        void Awake()
        {
            Application.targetFrameRate = 60;
            levels = JsonUtility.FromJson<LevelFile>(Resources.Load<TextAsset>("levels").text).levels;
            font = Resources.Load<Font>("Fonts/Baloo2-ExtraBold"); rounded = MakeRounded(); sfx = gameObject.AddComponent<Sfx>();
            Texts.English = PlayerPrefs.GetInt("en", 0) == 1; sfx.SoundOn = Opt("sound"); sfx.Music(Opt("music"));
            cam = Camera.main; if (cam == null) cam = new GameObject("Main Camera").AddComponent<Camera>();
            cam.orthographic = true; cam.clearFlags = CameraClearFlags.SolidColor; cam.backgroundColor = Ink;
            if (FindFirstObjectByType<AudioListener>() == null) cam.gameObject.AddComponent<AudioListener>();

            var c = new GameObject("Canvas").AddComponent<Canvas>(); c.renderMode = RenderMode.ScreenSpaceOverlay; c.transform.SetParent(transform);
            var s = c.gameObject.AddComponent<CanvasScaler>(); s.uiScaleMode = CanvasScaler.ScaleMode.ScaleWithScreenSize; s.referenceResolution = new Vector2(1080, 1920); s.matchWidthOrHeight = .5f;
            c.gameObject.AddComponent<GraphicRaycaster>(); root = c.GetComponent<RectTransform>();
            var es = new GameObject("EventSystem"); es.transform.SetParent(transform); es.AddComponent<EventSystem>(); es.AddComponent<StandaloneInputModule>();
            Home();
        }

        // ---------- Figurat
        Sprite Pic(string path, float ppu = 256f / 1.36f)
        {
            Sprite s; if (cache.TryGetValue(path, out s)) return s;
            var t = Resources.Load<Texture2D>(path); if (t == null) { Debug.LogError("Mungon figura: " + path); return null; }
            return cache[path] = Sprite.Create(t, new Rect(0, 0, t.width, t.height), new Vector2(.5f, .5f), ppu);
        }
        Sprite Fig(string n) { return Pic("Sprites/" + n); }
        static Sprite MakeRounded()
        {
            const int n = 96, r = 44; var t = new Texture2D(n, n, TextureFormat.RGBA32, false);
            for (int y = 0; y < n; y++) for (int x = 0; x < n; x++)
            {
                float dx = Mathf.Max(0, Mathf.Max(r - x - .5f, x + .5f - (n - r))), dy = Mathf.Max(0, Mathf.Max(r - y - .5f, y + .5f - (n - r)));
                t.SetPixel(x, y, new Color(1, 1, 1, Mathf.Clamp01(r - Mathf.Sqrt(dx * dx + dy * dy) + .5f)));
            }
            t.Apply(); return Sprite.Create(t, new Rect(0, 0, n, n), new Vector2(.5f, .5f), 100, 0, SpriteMeshType.FullRect, new Vector4(r, r, r, r));
        }
        static Sprite MakeDark()
        {
            const int n = 512; const float tiles = 40; var t = new Texture2D(n, n, TextureFormat.RGBA32, false); t.wrapMode = TextureWrapMode.Clamp;
            for (int y = 0; y < n; y++) for (int x = 0; x < n; x++)
            {
                float d = Vector2.Distance(new Vector2(x + .5f, y + .5f), new Vector2(n / 2f, n / 2f)) * tiles / n;
                t.SetPixel(x, y, new Color(.047f, .031f, .11f, .94f * Mathf.InverseLerp(1.6f, 3.6f, d)));
            }
            t.Apply(); return Sprite.Create(t, new Rect(0, 0, n, n), new Vector2(.5f, .5f), n / tiles);
        }

        // ---------- Pjesët e ndërfaqes
        static RectTransform Box(Transform p, string n, Vector2 aMin, Vector2 aMax, Vector2 oMin, Vector2 oMax)
        {
            var r = new GameObject(n, typeof(RectTransform)).GetComponent<RectTransform>(); r.SetParent(p, false);
            r.anchorMin = aMin; r.anchorMax = aMax; r.offsetMin = oMin; r.offsetMax = oMax; return r;
        }
        static RectTransform Full(Transform p, string n) { return Box(p, n, Vector2.zero, Vector2.one, Vector2.zero, Vector2.zero); }
        static RectTransform At(Transform p, string n, float ax, float ay, float x, float y, float w, float h)
        {
            var a = new Vector2(ax, ay); var r = Box(p, n, a, a, Vector2.zero, Vector2.zero); r.sizeDelta = new Vector2(w, h); r.anchoredPosition = new Vector2(x, y); return r;
        }
        Image Panel(RectTransform r, Color c, bool round = true)
        {
            var i = r.gameObject.AddComponent<Image>(); i.color = c; if (round) { i.sprite = rounded; i.type = Image.Type.Sliced; } return i;
        }
        Text Label(RectTransform r, string s, int size, Color c, TextAnchor a = TextAnchor.MiddleCenter)
        {
            var t = r.gameObject.AddComponent<Text>(); t.font = font; t.text = s; t.fontSize = size; t.color = c; t.alignment = a; t.raycastTarget = false;
            t.resizeTextForBestFit = true; t.resizeTextMinSize = 20; t.resizeTextMaxSize = size; return t;
        }
        Image Icon(RectTransform r, Sprite s) { var i = r.gameObject.AddComponent<Image>(); i.sprite = s; i.preserveAspect = true; i.raycastTarget = false; return i; }
        Text Btn(RectTransform r, string s, Color c, Color ink, Action f, int size = 56)
        {
            var i = Panel(r, c); var b = r.gameObject.AddComponent<Button>(); b.targetGraphic = i; b.onClick.AddListener(() => { sfx.Play("tap"); f(); });
            return Label(Box(r, "Teksti", Vector2.zero, Vector2.one, new Vector2(24, 8), new Vector2(-24, -8)), s, size, ink);
        }
        RectTransform NewScreen()
        {
            if (screen != null) Destroy(screen.gameObject); if (backdrop != null) Destroy(backdrop.gameObject); backdrop = null; CloseDialog(); screen = Full(root, "Ekrani"); Safe(); return screen;
        }
        void Safe()
        {
            var s = lastSafe = Screen.safeArea; if (screen == null || Screen.width == 0) return;
            screen.anchorMin = new Vector2(s.xMin / Screen.width, s.yMin / Screen.height); screen.anchorMax = new Vector2(s.xMax / Screen.width, s.yMax / Screen.height);
        }
        void ClearWorld() { if (world != null) Destroy(world.gameObject); world = null; game = null; catR.Clear(); eyesR.Clear(); itemR.Clear(); gateR.Clear(); darkR = null; }

        // ---------- Ekranet
        int NextLevel() { for (int i = 0; i < levels.Length; i++) if (Stars(i) == 0) return i; return levels.Length - 1; }
        void Home()
        {
            ClearWorld(); var p = NewScreen(); onBack = Application.Quit; cam.backgroundColor = Hex(0x1b2b5e);
            backdrop = Full(root, "Sfondi"); backdrop.SetAsFirstSibling(); var bg = backdrop; var im = bg.gameObject.AddComponent<Image>(); im.sprite = Fig("title"); im.raycastTarget = false;
            var f = bg.gameObject.AddComponent<AspectRatioFitter>(); f.aspectMode = AspectRatioFitter.AspectMode.EnvelopeParent; f.aspectRatio = .5f;
            var t = Label(At(p, "Titulli", .5f, 1, 0, -210, 1000, 340), Texts.Get("title2"), 170, Color.white); t.lineSpacing = .75f; var sh = t.gameObject.AddComponent<Shadow>(); sh.effectColor = Hex(0x8f1b30); sh.effectDistance = new Vector2(0, -12);
            int n = NextLevel();
            Btn(At(p, "Luaj", .5f, 0, 0, 480, 860, 160), Stars(0) > 0 ? Texts.Get("cont", n + 1) : Texts.Get("play"), Cheese, Ink, () => StartLevel(n));
            Btn(At(p, "Nivelet", .5f, 0, 0, 300, 860, 150), Texts.Get("levels"), Color.white, Ink, Levels);
            Btn(At(p, "Cilesimet", .5f, 0, 0, 130, 860, 150), Texts.Get("settings"), Color.white, Ink, Settings);
        }
        void Bar(RectTransform p, string title)
        {
            Btn(At(p, "Kthehu", 0, 1, 150, -90, 230, 110), Texts.Get("back"), new Color(1, 1, 1, .16f), Color.white, Home, 42);
            Label(At(p, "Titulli", .5f, 1, 60, -90, 520, 120), title, 72, Color.white); onBack = Home;
        }
        void Levels()
        {
            ClearWorld(); cam.backgroundColor = Ink; var p = NewScreen(); Bar(p, Texts.Get("levels"));
            var view = Box(p, "Lista", Vector2.zero, Vector2.one, new Vector2(30, 20), new Vector2(-30, -180)); Panel(view, new Color(0, 0, 0, .01f), false); view.gameObject.AddComponent<RectMask2D>();
            const float wh = 640; var body = Box(view, "Brenda", new Vector2(0, 1), Vector2.one, Vector2.zero, Vector2.zero); body.pivot = new Vector2(.5f, 1); body.sizeDelta = new Vector2(0, wh * 5); body.anchoredPosition = Vector2.zero;
            var sc = view.gameObject.AddComponent<ScrollRect>(); sc.content = body; sc.viewport = view; sc.horizontal = false; sc.scrollSensitivity = 40;
            for (int w = 0; w < 5; w++)
            {
                var card = Box(body, "Bota", new Vector2(0, 1), Vector2.one, new Vector2(0, -wh * (w + 1) + 30), new Vector2(0, -wh * w)); Panel(card, WorldTop[w]);
                int sum = 0; for (int k = 0; k < 8; k++) sum += Stars(w * 8 + k);
                Label(Box(card, "Emri", new Vector2(0, 1), Vector2.one, new Vector2(40, -110), new Vector2(-40, -10)), Texts.Get("w" + (w + 1)) + "   " + sum + "/24", 56, Color.white, TextAnchor.MiddleLeft);
                for (int k = 0; k < 8; k++)
                {
                    int i = w * 8 + k; bool open = i == 0 || Stars(i - 1) > 0 || Stars(i) > 0; float x0 = k % 4 * .25f, top = -115 - k / 4 * 245;
                    var cell = Box(card, "Niveli", new Vector2(x0, 1), new Vector2(x0 + .25f, 1), new Vector2(14, top - 230), new Vector2(-14, top));
                    if (!open) { Panel(cell, new Color(0, 0, 0, .2f)); Label(Full(cell, "Nr"), (i + 1).ToString(), 64, new Color(1, 1, 1, .55f)); continue; }
                    var l = Btn(cell, (i + 1).ToString(), Stars(i) == 0 ? Cheese : Paper, Ink, () => StartLevel(i), 72); l.rectTransform.offsetMin = new Vector2(10, 60);
                    for (int q = 0; q < 3; q++) Icon(At(cell, "Yll", .5f, 0, (q - 1) * 56, 48, 62, 62), Fig(q < Stars(i) ? "star_on" : "star_off"));
                }
            }
            Canvas.ForceUpdateCanvases(); body.anchoredPosition = new Vector2(0, Mathf.Clamp(NextLevel() / 8 * wh, 0, Mathf.Max(0, wh * 5 - view.rect.height)));
        }
        void Settings()
        {
            ClearWorld(); cam.backgroundColor = Ink; var p = NewScreen(); Bar(p, Texts.Get("settings")); int row = 0;
            Func<RectTransform> next = () => At(p, "Rreshti", .5f, 1, 0, -290 - 170 * row++, 960, 145);
            foreach (var k in new[] { "sound", "music", "vib" })
            {
                string key = k; Text l = null; Func<string> s = () => Texts.Get(key) + ": " + Texts.Get(Opt(key) ? "on" : "off");
                l = Btn(next(), s(), Paper, Ink, () => { SetOpt(key, !Opt(key)); sfx.SoundOn = Opt("sound"); sfx.Music(Opt("music")); l.text = s(); });
            }
            Btn(next(), Texts.Get("lang"), Paper, Ink, () => { Texts.English = !Texts.English; PlayerPrefs.SetInt("en", Texts.English ? 1 : 0); PlayerPrefs.Save(); Settings(); });
            bool armed = false; Text r = null;
            r = Btn(next(), Texts.Get("reset"), Paper, Red, () =>
            {
                if (!armed) { armed = true; r.text = Texts.Get("sure"); return; }
                for (int i = 0; i < levels.Length; i++) PlayerPrefs.DeleteKey("stars" + i); foreach (var t in TipNames) PlayerPrefs.DeleteKey("tip_" + t);
                PlayerPrefs.Save(); armed = false; r.text = Texts.Get("done");
            });
            Label(At(p, "Privatesia", .5f, 1, 0, -290 - 170 * row, 940, 170), Texts.Get("privacy"), 40, Hex(0xddd4f7));
        }

        // ---------- Dialogët
        void CloseDialog() { if (dialog != null) Destroy(dialog.gameObject); dialog = null; }
        void Dialog(string title, string body, string icon, int stars, Action back, params KeyValuePair<string, Action>[] buttons)
        {
            CloseDialog(); dialog = Full(root, "Dialogu"); Panel(dialog, new Color(.07f, .05f, .16f, .75f), false); onBack = back;
            float h = 210 + (body != null ? 230 : 0) + (icon != null || stars >= 0 ? 260 : 0) + buttons.Length * 165; var c = At(dialog, "Karta", .5f, .5f, 0, 0, 920, h); Panel(c, Paper); float y = -50;
            if (icon != null) { Icon(At(c, "Figura", .5f, 1, 0, y - 110, 250, 250), Fig(icon)); y -= 250; }
            Label(At(c, "Titulli", .5f, 1, 0, y - 50, 840, 110), title, 84, Ink); y -= 120;
            if (stars >= 0) { for (int q = 0; q < 3; q++) Icon(At(c, "Yll", .5f, 1, (q - 1) * 220, y - 110, q == 1 ? 250 : 200, q == 1 ? 250 : 200), Fig(q < stars ? "star_on" : "star_off")); y -= 240; }
            if (body != null) { Label(At(c, "Teksti", .5f, 1, 0, y - 105, 820, 200), body, 46, Ink); y -= 225; }
            for (int i = 0; i < buttons.Length; i++) { var b = buttons[i]; Btn(At(c, "Butoni", .5f, 1, 0, y - 75 - i * 165, 820, 145), b.Key, i == 0 ? Cheese : Color.white, Ink, b.Value); }
        }
        static KeyValuePair<string, Action> B(string key, Action f) { return new KeyValuePair<string, Action>(Texts.Get(key), f); }
        void Pause()
        {
            if (game == null || paused || game.State == GameState.Won || game.State == GameState.Lost) return; paused = true;
            Dialog(Texts.Get("pause"), null, null, -1, Resume, B("resume", Resume), B("restart", () => StartLevel(current)), B("quit", Levels));
        }
        void Resume() { CloseDialog(); paused = false; onBack = Pause; }

        static readonly string[] TipNames = { "cheese", "milk", "pepper", "tunnel", "C", "A", "gate", "dark" };
        void Tips()
        {
            string all = string.Concat(game.Level.rows);
            foreach (var t in TipNames)
            {
                bool has = t == "cheese" || (t == "milk" && all.Contains("L")) || (t == "pepper" && all.Contains("P")) || (t == "tunnel" && all.Contains("a")) || (t == "C" && all.Contains("C")) || (t == "A" && all.Contains("A")) || (t == "gate" && all.Contains("G")) || (t == "dark" && game.Level.dark);
                if (!has || PlayerPrefs.GetInt("tip_" + t, 0) == 1) continue;
                PlayerPrefs.SetInt("tip_" + t, 1); PlayerPrefs.Save(); paused = true;
                string pic = t == "C" ? "catC_hunt0" : t == "A" ? "catA_hunt0" : t == "tunnel" ? "tunnel_a" : t == "gate" ? "gate_closed" : t == "dark" ? "eyes_hunt" : t;
                Dialog(Texts.Get("t_" + t), Texts.Get("d_" + t), pic, -1, Tips, B("ok", Tips)); return;
            }
            Resume();
        }

        // ---------- Niveli
        SpriteRenderer Spr(string n, Sprite s, float x, float y, int order)
        {
            var r = new GameObject(n).AddComponent<SpriteRenderer>(); r.transform.SetParent(world, false); r.sprite = s; r.sortingOrder = order; r.transform.localPosition = new Vector3(x, -y, 0); return r;
        }
        void StartLevel(int i)
        {
            ClearWorld(); current = i; var p = NewScreen(); game = new GameEngine(levels[i], (uint)UnityEngine.Random.Range(1, int.MaxValue)); int w = game.Level.world - 1; cam.backgroundColor = WorldBg[w]; endTimer = -1; shake = 0; swiping = false;
            hudLives = new Image[3]; for (int k = 0; k < 3; k++) hudLives[k] = Icon(At(p, "Jeta", 0, 1, 70 + k * 85, -80, 100, 100), Fig("mouse0"));
            hudLevel = Label(At(p, "Niveli", .5f, 1, 0, -80, 330, 90), Texts.Get("level", i + 1), 54, Color.white);
            Icon(At(p, "Djathi", 1, 1, -375, -80, 100, 100), Fig("cheese")); hudCheese = Label(At(p, "Numri", 1, 1, -240, -80, 170, 90), "", 54, Color.white, TextAnchor.MiddleLeft);
            Btn(At(p, "Pauza", 1, 1, -85, -80, 120, 110), "II", new Color(1, 1, 1, .16f), Color.white, Pause);
            sayText = Label(At(p, "Gati", .5f, .5f, 0, 0, 900, 200), Texts.Get("ready"), 140, Color.white); sayText.gameObject.AddComponent<Shadow>().effectDistance = new Vector2(0, -10);

            world = new GameObject("Bota").transform; var g = game;
            Spr("Tabela", Pic("Boards/level" + g.Level.id, 72), (g.W - 1) / 2f, (g.H - 1) / 2f, 0);
            foreach (var t in g.TunnelKind) Spr("Tuneli", Fig("tunnel_" + t.Value), t.Key % g.W, t.Key / g.W, 1);
            exitR = Spr("Strofulla", Fig("exit_closed"), g.ExitX, g.ExitY, 1);
            foreach (int k in g.Gates) { var r = Spr("Dera", Fig("gate_open"), k % g.W, k / g.W, 2); if (!g.IsWall(k % g.W - 1, k / g.W)) r.transform.localEulerAngles = new Vector3(0, 0, -90); gateR[k] = r; }
            foreach (var it in g.Items) itemR[it.Key] = Spr("Sendi", Fig(it.Value == 'o' ? "cheese" : it.Value == 'L' ? "milk" : "pepper"), it.Key % g.W, it.Key / g.W, 3);
            mouseR = Spr("Miu", Fig("mouse0"), g.StartX, g.StartY, 5); mouseR.transform.localScale = Vector3.one * 1.2f;
            foreach (var c in g.Cats) { var cr = Spr("Macja", Fig("cat" + c.Type + "_walk0"), c.X, c.Y, 6); cr.transform.localScale = Vector3.one * 1.12f; catR.Add(cr); if (g.Level.dark) eyesR.Add(Spr("Syte", Fig("eyes"), c.X, c.Y, 9)); }
            if (g.Level.dark) darkR = Spr("Erresira", MakeDark(), g.StartX, g.StartY, 8);
            Hud(); Fit(); paused = false; onBack = Pause; Tips();
        }
        void Hud() { hudCheese.text = game.Got + "/" + game.Total; for (int k = 0; k < 3; k++) hudLives[k].color = new Color(1, 1, 1, k < game.Lives ? 1 : .22f); }
        void Fit()
        {
            if (game == null) return; float top = 170f * root.localScale.y + Screen.height - Screen.safeArea.yMax, bottom = Screen.safeArea.yMin + 20, free = Mathf.Max(.2f, 1 - (top + bottom) / Screen.height);
            float size = Mathf.Max((game.H - .6f) / 2f / free, (game.W - .6f) / 2f / cam.aspect); cam.orthographicSize = size;
            float shift = (top - bottom) / Screen.height * size; cam.transform.position = new Vector3((game.W - 1) / 2f, -(game.H - 1) / 2f + shift, -10);
        }
        static readonly float[] Angle = { 0, -90, 180, 90 };
        void Place(SpriteRenderer r, Mover m) { r.transform.localPosition = new Vector3((float)game.PosX(m), -(float)game.PosY(m), 0); r.transform.localRotation = Quaternion.Slerp(r.transform.localRotation, Quaternion.Euler(0, 0, Angle[m.Face]), Time.deltaTime * 18); }

        void Update()
        {
            if (Screen.safeArea != lastSafe) Safe();
            if (Input.GetKeyDown(KeyCode.Escape) && onBack != null) { onBack(); return; }
            if (game == null) return;
            Fit(); if (paused) return; Steering();
            game.Update(Mathf.Min(.05f, Time.deltaTime));
            foreach (var e in game.Events)
            {
                sfx.Play(e);
                if (e == "caught") { shake = 1; if (Opt("vib")) Vibrate(); }
                if (e == "won" || e == "lost") endTimer = .75f;
            }
            if (game.Events.Count > 0) { game.Events.Clear(); Hud(); }
            Draw();
            if (endTimer > 0) { endTimer -= Time.deltaTime; if (endTimer <= 0) Finish(); }
        }
        static void Vibrate()
        {
#if UNITY_ANDROID || UNITY_IOS
            Handheld.Vibrate();
#endif
        }
        void Steering()
        {
            if (Input.GetKeyDown(KeyCode.UpArrow) || Input.GetKeyDown(KeyCode.W)) game.Steer(0);
            if (Input.GetKeyDown(KeyCode.RightArrow) || Input.GetKeyDown(KeyCode.D)) game.Steer(1);
            if (Input.GetKeyDown(KeyCode.DownArrow) || Input.GetKeyDown(KeyCode.S)) game.Steer(2);
            if (Input.GetKeyDown(KeyCode.LeftArrow) || Input.GetKeyDown(KeyCode.A)) game.Steer(3);
            if (Input.GetMouseButtonDown(0)) { anchor = Input.mousePosition; swiping = true; }
            if (!Input.GetMouseButton(0)) { swiping = false; return; }
            if (!swiping) return; Vector2 now = Input.mousePosition, d = now - anchor; if (d.magnitude < Screen.width * .045f) return;
            game.Steer(Mathf.Abs(d.x) > Mathf.Abs(d.y) ? (d.x > 0 ? 1 : 3) : (d.y > 0 ? 0 : 2)); anchor = now;
        }
        void Draw()
        {
            var g = game; float t = Time.time; sayText.enabled = g.State == GameState.Ready;
            foreach (var it in itemR) { bool on = g.Items.ContainsKey(it.Key); it.Value.enabled = on; if (on) it.Value.transform.localScale = Vector3.one * (.92f + .06f * Mathf.Sin(t * 3 + it.Key)); }
            exitR.sprite = Fig(g.ExitOpen ? "exit_open" : "exit_closed"); foreach (var r in gateR.Values) r.sprite = Fig(!g.GatesOpen ? "gate_closed" : g.GateWarn ? "gate_warn" : "gate_open");
            Place(mouseR, g.Mouse); mouseR.sprite = Fig("mouse" + (g.Mouse.Dir >= 0 ? (int)(t * 14) % 4 : 0)); mouseR.color = g.Boost > 0 ? Hex(0xffb08a) : g.State == GameState.Won ? new Color(1, 1, 1, .35f) : Color.white;
            for (int i = 0; i < catR.Count; i++)
            {
                var c = g.Cats[i]; bool hunt = c.Alert > 0; Place(catR[i], c); catR[i].sprite = Fig("cat" + c.Type + (g.Freeze > 0 ? "_drink" : (hunt ? "_hunt" : "_walk") + (int)(t * (hunt ? 9 : 5)) % 4));
                if (darkR != null) { Place(eyesR[i], c); eyesR[i].enabled = g.Freeze <= 0; eyesR[i].sprite = Fig(hunt ? "eyes_hunt" : "eyes"); }
            }
            if (darkR != null) darkR.transform.localPosition = mouseR.transform.localPosition;
            shake = Mathf.Max(0, shake - Time.deltaTime * 2.5f); world.localPosition = new Vector3(Mathf.Sin(t * 70), Mathf.Cos(t * 83), 0) * shake * .12f;
        }
        void Finish()
        {
            var g = game; paused = true;
            if (g.State != GameState.Won) { Dialog(Texts.Get("lost"), null, "catS_hunt0", -1, Levels, B("again", () => StartLevel(current)), B("quit", Levels)); return; }
            int s = g.Stars; bool last = current == levels.Length - 1; if (s > Stars(current)) PlayerPrefs.SetInt("stars" + current, s); PlayerPrefs.Save();
            var b = new List<KeyValuePair<string, Action>>(); if (!last) b.Add(B("next", () => StartLevel(current + 1))); b.Add(B("again", () => StartLevel(current))); b.Add(B("quit", Levels));
            Dialog(Texts.Get(last ? "finished" : "won"), Texts.Get("goal", g.Time.ToString("0.0"), g.Level.par), null, s, Levels, b.ToArray());
        }
        void OnApplicationPause(bool p) { if (p) Pause(); }
        void OnApplicationFocus(bool f) { if (!f && !Application.isEditor) Pause(); }
    }
}
