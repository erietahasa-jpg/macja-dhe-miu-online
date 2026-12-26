// Logjika e lojës, pa asnjë varësi nga Unity. E njëjtë me src/engine.js të versionit web.
using System;
using System.Collections.Generic;

namespace AlmostCaught
{
    [Serializable] public class LevelData { public int id; public int world; public string[] rows; public double catSpeed; public bool dark; public double par; }
    [Serializable] public class LevelFile { public LevelData[] levels; }

    public enum GameState { Ready, Play, Won, Lost }

    public class Mover { public int X, Y, Dir = -1, Face; public double P; }
    public class Mouse : Mover { public int Want = -1; }
    public class Cat : Mover { public char Type; public double Alert, T; }

    public class GameEngine
    {
        public static readonly int[] DX = { 0, 1, 0, -1 }, DY = { -1, 0, 1, 0 }; // lart, djathtas, poshtë, majtas
        public const double MouseSpeed = 4.4, GateOpenTime = 3.2, GateClosedTime = 2.2, PowerTime = 5, BoostFactor = 1.45, ReadyTime = 1.4, HitDistance = 0.62;

        public readonly LevelData Level; public readonly int W, H, Total;
        public readonly Dictionary<int, char> Items = new Dictionary<int, char>();
        public readonly HashSet<int> Gates = new HashSet<int>();
        public readonly Dictionary<int, int> Link = new Dictionary<int, int>();
        public readonly Dictionary<int, char> TunnelKind = new Dictionary<int, char>();
        public readonly List<string> Events = new List<string>();
        public readonly List<Cat> Cats = new List<Cat>();
        public Mouse Mouse; public int StartX, StartY, ExitX, ExitY, Got, Lives;
        public double Time, Clock, Ready, Boost, Freeze; public GameState State;
        public Action OnCell; // përdoret nga testi automatik

        readonly bool[] wall; readonly List<Cat> starts = new List<Cat>(); uint seed;

        public GameEngine(LevelData level, uint seed, int lives = 3)
        {
            Level = level; this.seed = seed; Lives = lives; W = level.rows[0].Length; H = level.rows.Length; wall = new bool[W * H];
            for (int y = 0; y < H; y++) for (int x = 0; x < W; x++)
            {
                char c = level.rows[y][x]; int i = y * W + x; wall[i] = c == '#';
                if (c == 'M') { StartX = x; StartY = y; }
                else if (c == 'E') { ExitX = x; ExitY = y; }
                else if (c == 'G') Gates.Add(i);
                else if (c == 'o' || c == 'P' || c == 'L') { Items[i] = c; if (c == 'o') Total++; }
                else if (c == 'a' || c == 'b')
                {
                    foreach (var t in TunnelKind) if (t.Value == c) { Link[t.Key] = i; Link[i] = t.Key; }
                    TunnelKind[i] = c;
                }
                else if (c == 'S' || c == 'C' || c == 'A') starts.Add(new Cat { Type = c, X = x, Y = y });
            }
            ResetPositions();
        }

        void ResetPositions()
        {
            Ready = ReadyTime; State = GameState.Ready; Boost = Freeze = 0; Mouse = new Mouse { X = StartX, Y = StartY }; Cats.Clear();
            for (int i = 0; i < starts.Count; i++) Cats.Add(new Cat { Type = starts[i].Type, X = starts[i].X, Y = starts[i].Y, Face = 2, T = i * 1.5 });
        }

        public bool GatesOpen { get { return Clock % (GateOpenTime + GateClosedTime) < GateOpenTime; } }
        public bool GateWarn { get { double t = Clock % (GateOpenTime + GateClosedTime); return t > GateOpenTime - 0.8 && t < GateOpenTime; } }
        public bool ExitOpen { get { return Got >= Total; } }
        public bool IsWall(int x, int y) { return x < 0 || y < 0 || x >= W || y >= H || wall[y * W + x]; }
        public bool Open(int x, int y) { return !IsWall(x, y) && (GatesOpen || !Gates.Contains(y * W + x)); }
        public bool Can(Mover e, int d) { return d >= 0 && Open(e.X + DX[d], e.Y + DY[d]); }
        public double PosX(Mover e) { return e.Dir < 0 ? e.X : e.X + DX[e.Dir] * e.P; }
        public double PosY(Mover e) { return e.Dir < 0 ? e.Y : e.Y + DY[e.Dir] * e.P; }
        public void Steer(int d) { Mouse.Want = d; }
        public int Stars { get { return State != GameState.Won ? 0 : 1 + (Lives >= 3 ? 1 : 0) + (Time <= Level.par ? 1 : 0); } }

        double Rand()
        {
            unchecked
            {
                seed += 0x6d2b79f5u; uint t = seed;
                t = (t ^ (t >> 15)) * (t | 1u); t ^= t + (t ^ (t >> 7)) * (t | 61u);
                return (t ^ (t >> 14)) / 4294967296.0;
            }
        }

        public int[] Dist(int tx, int ty)
        {
            var D = new int[W * H]; for (int i = 0; i < D.Length; i++) D[i] = -1;
            var q = new Queue<int>(); q.Enqueue(ty * W + tx); D[ty * W + tx] = 0;
            while (q.Count > 0)
            {
                int i = q.Dequeue(), x = i % W, y = i / W;
                for (int d = 0; d < 4; d++)
                {
                    int j = (y + DY[d]) * W + x + DX[d];
                    if (Open(x + DX[d], y + DY[d]) && D[j] < 0) { D[j] = D[i] + 1; q.Enqueue(j); }
                }
            }
            return D;
        }

        bool Sees(Cat c)
        {
            if (c.X != Mouse.X && c.Y != Mouse.Y) return false;
            int n = Math.Abs(c.X - Mouse.X) + Math.Abs(c.Y - Mouse.Y); if (n > 7) return false;
            int sx = Math.Sign(Mouse.X - c.X), sy = Math.Sign(Mouse.Y - c.Y);
            for (int k = 1; k < n; k++) if (!Open(c.X + sx * k, c.Y + sy * k)) return false;
            return true;
        }

        void Think(Cat c)
        {
            var opts = new List<int>(); for (int d = 0; d < 4; d++) if (Can(c, d)) opts.Add(d);
            if (opts.Count == 0) { c.Dir = -1; return; }
            if (Sees(c)) { if (c.Alert <= 0) Events.Add("alert"); c.Alert = 2.5; }
            if (c.Alert > 0 || (c.Type != 'S' && c.T % 14 > 5))
            {
                int tx = Mouse.X, ty = Mouse.Y;
                if (c.Type == 'A' && Mouse.Dir >= 0 && Math.Abs(c.X - tx) + Math.Abs(c.Y - ty) > 4)
                    for (int k = 0; k < 4 && Open(tx + DX[Mouse.Dir], ty + DY[Mouse.Dir]); k++) { tx += DX[Mouse.Dir]; ty += DY[Mouse.Dir]; }
                var D = Dist(tx, ty); int best = -1, bd = int.MaxValue;
                foreach (int d in opts) { int v = D[(c.Y + DY[d]) * W + c.X + DX[d]]; if (v >= 0 && v < bd) { bd = v; best = d; } }
                if (best >= 0) { c.Dir = best; return; }
            }
            var fwd = c.Dir < 0 ? opts : opts.FindAll(d => d != (c.Dir + 2) % 4);
            var pick = fwd.Count > 0 ? fwd : opts;
            c.Dir = pick[(int)(Rand() * pick.Count)];
        }

        void Arrive()
        {
            int i = Mouse.Y * W + Mouse.X; char it;
            if (Items.TryGetValue(i, out it))
            {
                Items.Remove(i);
                if (it == 'o') { Got++; Events.Add("cheese"); if (ExitOpen) Events.Add("open"); }
                if (it == 'P') { Boost = PowerTime; Events.Add("pepper"); }
                if (it == 'L') { Freeze = PowerTime; Events.Add("milk"); }
            }
            int to; if (Link.TryGetValue(i, out to)) { Mouse.X = to % W; Mouse.Y = to / W; Events.Add("tunnel"); }
            if (ExitOpen && Mouse.X == ExitX && Mouse.Y == ExitY) { State = GameState.Won; Events.Add("won"); }
        }

        void MoveMouse(double dt)
        {
            var m = Mouse; double left = MouseSpeed * (Boost > 0 ? BoostFactor : 1) * dt;
            while (left > 0 && State == GameState.Play)
            {
                if (m.P > 0)
                {
                    if (m.Want == (m.Dir + 2) % 4) { m.X += DX[m.Dir]; m.Y += DY[m.Dir]; m.Dir = m.Want; m.P = 1 - m.P; }
                }
                else
                {
                    if (OnCell != null) OnCell();
                    if (Can(m, m.Want)) m.Dir = m.Want; else if (!Can(m, m.Dir)) { m.Dir = -1; return; }
                }
                m.Face = m.Dir; double s = Math.Min(left, 1 - m.P); m.P += s; left -= s;
                if (m.P >= 1 - 1e-9) { m.X += DX[m.Dir]; m.Y += DY[m.Dir]; m.P = 0; Arrive(); }
            }
        }

        void MoveCat(Cat c, double dt)
        {
            double left = Level.catSpeed * (c.Alert > 0 ? 1.08 : 1) * dt; c.Alert -= dt; c.T += dt;
            while (left > 0)
            {
                if (c.P == 0) { Think(c); if (c.Dir < 0) return; c.Face = c.Dir; }
                double s = Math.Min(left, 1 - c.P); c.P += s; left -= s;
                if (c.P >= 1 - 1e-9) { c.X += DX[c.Dir]; c.Y += DY[c.Dir]; c.P = 0; }
            }
        }

        public void Update(double dt)
        {
            if (State == GameState.Ready) { Ready -= dt; if (Ready <= 0) State = GameState.Play; return; }
            if (State != GameState.Play) return;
            Time += dt; Clock += dt; Boost = Math.Max(0, Boost - dt); Freeze = Math.Max(0, Freeze - dt);
            MoveMouse(dt);
            if (State != GameState.Play || Freeze > 0) return; // macet po pinë qumësht dhe janë të padëmshme
            double ax = PosX(Mouse), ay = PosY(Mouse);
            foreach (var c in Cats)
            {
                MoveCat(c, dt); double dx = ax - PosX(c), dy = ay - PosY(c);
                if (Math.Sqrt(dx * dx + dy * dy) < HitDistance)
                {
                    Lives--; Events.Add("caught");
                    if (Lives <= 0) { State = GameState.Lost; Events.Add("lost"); } else ResetPositions();
                    return;
                }
            }
        }
    }
}
