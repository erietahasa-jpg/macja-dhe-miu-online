// Tinguj dhe muzikë të krijuara me kod.
using System.Collections.Generic;
using UnityEngine;

namespace AlmostCaught
{
    public class Sfx : MonoBehaviour
    {
        const int Rate = 44100;
        readonly Dictionary<string, AudioClip> clips = new Dictionary<string, AudioClip>();
        AudioSource fx, music;
        public bool SoundOn = true;

        // { frekuenca, fillimi, zgjatja, zëri, frekuenca në fund (0 = e njëjtë) }
        static readonly Dictionary<string, float[][]> Notes = new Dictionary<string, float[][]> {
            { "cheese", new[] { new[] { 880f, 0f, .09f, .3f, 0f }, new[] { 1318f, .06f, .12f, .3f, 0f } } },
            { "open", new[] { new[] { 523f, 0f, .22f, .3f, 0f }, new[] { 659f, .08f, .22f, .3f, 0f }, new[] { 784f, .16f, .22f, .3f, 0f }, new[] { 1046f, .24f, .3f, .3f, 0f } } },
            { "pepper", new[] { new[] { 300f, 0f, .35f, .3f, 1200f } } },
            { "milk", new[] { new[] { 520f, 0f, .25f, .35f, 260f }, new[] { 390f, .18f, .3f, .35f, 200f } } },
            { "tunnel", new[] { new[] { 700f, 0f, .22f, .35f, 140f } } },
            { "alert", new[] { new[] { 620f, 0f, .12f, .2f, 760f } } },
            { "caught", new[] { new[] { 700f, 0f, .16f, .35f, 950f }, new[] { 950f, .15f, .4f, .35f, 260f } } },
            { "won", new[] { new[] { 659f, 0f, .35f, .3f, 0f }, new[] { 784f, .1f, .35f, .3f, 0f }, new[] { 988f, .2f, .35f, .3f, 0f }, new[] { 1318f, .3f, .35f, .3f, 0f }, new[] { 1568f, .4f, .4f, .3f, 0f } } },
            { "lost", new[] { new[] { 440f, 0f, .4f, .3f, 0f }, new[] { 392f, .18f, .4f, .3f, 0f }, new[] { 330f, .36f, .4f, .3f, 0f }, new[] { 247f, .54f, .5f, .3f, 0f } } },
            { "tap", new[] { new[] { 520f, 0f, .06f, .2f, 0f } } },
        };
        static readonly int[] Lead = { 69, 0, 71, 72, 0, 76, 0, 74, 0, 72, 71, 0, 69, 0, 68, 0, 69, 71, 0, 72, 0, 71, 0, 0, 69, 0, 0, 0, 72, 0, 74, 76, 0, 79, 0, 77, 0, 76, 74, 0, 72, 0, 71, 0, 72, 74, 0, 71, 0, 69, 0, 0, 69, 0, 0, 0 };
        static readonly int[] Bass = { 45, 45, 52, 50, 48, 50, 52, 45 };

        void Awake()
        {
            fx = gameObject.AddComponent<AudioSource>(); music = gameObject.AddComponent<AudioSource>(); music.loop = true; music.volume = .35f;
            foreach (var n in Notes)
            {
                float end = 0; foreach (var k in n.Value) end = Mathf.Max(end, k[1] + k[2]);
                var buf = new float[(int)((end + .05f) * Rate)]; foreach (var k in n.Value) Tone(buf, k[0], k[1], k[2], k[3], k[4]); clips[n.Key] = Clip(n.Key, buf);
            }
            const float step = .165f; var song = new float[(int)(Lead.Length * step * Rate)];
            for (int i = 0; i < Lead.Length; i++)
            {
                float t = i * step; int b = Bass[(i / 7) % Bass.Length], k = i % 7;
                if (Lead[i] > 0) Tone(song, Hz(Lead[i]), t, .24f, .3f, 0);
                if (k == 0) Tone(song, Hz(b), t, .4f, .5f, 0);
                if (k == 3 || k == 5) Tone(song, Hz(b + 12), t, .16f, .25f, 0);
            }
            music.clip = Clip("music", song);
        }
        static float Hz(int m) { return 440f * Mathf.Pow(2f, (m - 69) / 12f); }
        static AudioClip Clip(string n, float[] b) { var c = AudioClip.Create(n, b.Length, 1, Rate, false); c.SetData(b, 0); return c; }
        static void Tone(float[] buf, float f, float start, float dur, float vol, float f2)
        {
            int s = (int)(start * Rate), n = (int)(dur * Rate); float ph = 0;
            for (int i = 0; i < n && s + i < buf.Length; i++)
            {
                float p = (float)i / n; ph += (f2 > 0 ? f * Mathf.Pow(f2 / f, p) : f) / Rate;
                float tri = 4f * Mathf.Abs(ph - Mathf.Floor(ph + .5f)) - 1f;
                buf[s + i] += tri * vol * Mathf.Min(1f, i / 400f) * Mathf.Pow(1f - p, 2f);
            }
        }
        public void Play(string n) { AudioClip c; if (SoundOn && clips.TryGetValue(n, out c)) fx.PlayOneShot(c); }
        public void Music(bool on) { if (on && !music.isPlaying) music.Play(); if (!on) music.Stop(); }
    }
}
