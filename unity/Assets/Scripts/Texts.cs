using System.Collections.Generic;

namespace AlmostCaught
{
    public static class Texts
    {
        public static bool English;
        static readonly Dictionary<string, string[]> T = new Dictionary<string, string[]> {
            { "title2", new[] { "Gati\ntë kapa", "Almost\nCaught" } }, { "play", new[] { "Luaj", "Play" } }, { "cont", new[] { "Vazhdo: niveli {0}", "Continue: level {0}" } }, { "levels", new[] { "Nivelet", "Levels" } }, { "settings", new[] { "Cilësimet", "Settings" } },
            { "back", new[] { "Kthehu", "Back" } }, { "level", new[] { "Niveli {0}", "Level {0}" } }, { "sound", new[] { "Tingujt", "Sounds" } }, { "music", new[] { "Muzika", "Music" } }, { "vib", new[] { "Dridhja", "Vibration" } },
            { "lang", new[] { "Gjuha: Shqip", "Language: English" } }, { "reset", new[] { "Fshi përparimin", "Erase progress" } }, { "sure", new[] { "Prek sërish për ta fshirë", "Tap again to erase it" } }, { "done", new[] { "Përparimi u fshi", "Progress erased" } },
            { "on", new[] { "Po", "On" } }, { "off", new[] { "Jo", "Off" } }, { "pause", new[] { "Pauzë", "Paused" } }, { "resume", new[] { "Vazhdo", "Resume" } }, { "restart", new[] { "Nga fillimi", "Restart" } }, { "quit", new[] { "Dil te nivelet", "Back to levels" } },
            { "won", new[] { "Shpëtove!", "You escaped!" } }, { "lost", new[] { "Të kapi macja", "The cat got you" } }, { "next", new[] { "Niveli tjetër", "Next level" } }, { "again", new[] { "Provo sërish", "Try again" } }, { "finished", new[] { "I kalove të gjitha!", "You finished them all!" } },
            { "goal", new[] { "Koha: {0} s (ylli: {1} s)", "Time: {0} s (star: {1} s)" } }, { "ready", new[] { "Gati?", "Ready?" } }, { "ok", new[] { "Kuptova", "Got it" } },
            { "privacy", new[] { "Loja nuk mbledh asnjë të dhënë. Përparimi ruhet vetëm në këtë pajisje.", "This game collects no data. Your progress is stored only on this device." } },
            { "w1", new[] { "Kuzhina", "Kitchen" } }, { "w2", new[] { "Kopshti", "Garden" } }, { "w3", new[] { "Bodrumi", "Cellar" } }, { "w4", new[] { "Çatia", "Rooftop" } }, { "w5", new[] { "Kalaja", "Castle" } },
            { "t_cheese", new[] { "Mblidh djathin", "Collect the cheese" } }, { "d_cheese", new[] { "Rrëshqit gishtin për të lëvizur miun. Merr të gjithë djathin, pastaj hyr te strofulla.", "Swipe to move the mouse. Grab all the cheese, then run into the mouse hole." } },
            { "t_milk", new[] { "Tasi me qumësht", "Bowl of milk" } }, { "d_milk", new[] { "Macet ndalen për të pirë. Për 5 sekonda nuk të kapin dot.", "The cats stop to drink. For 5 seconds they cannot catch you." } },
            { "t_C", new[] { "Macja gjuetare", "The hunter cat" } }, { "d_C", new[] { "Të ndjek kudo që shkon, por lodhet dhe pushon herë pas here.", "It follows you everywhere, but it gets tired and rests now and then." } },
            { "t_pepper", new[] { "Speci djegës", "Hot pepper" } }, { "d_pepper", new[] { "Vrapon shumë më shpejt për 5 sekonda.", "You run much faster for 5 seconds." } },
            { "t_tunnel", new[] { "Tunelet", "Tunnels" } }, { "d_tunnel", new[] { "Hyr në njërin dhe del te tjetri me të njëjtën ngjyrë. Macet nuk futen dot.", "Enter one and pop out of the other with the same colour. Cats cannot fit." } },
            { "t_A", new[] { "Macja dinake", "The sly cat" } }, { "d_A", new[] { "Nuk të vjen nga pas. Të zë rrugën përpara.", "It does not chase from behind. It cuts you off in front." } },
            { "t_dark", new[] { "Errësira", "Darkness" } }, { "d_dark", new[] { "Sheh vetëm pranë teje. Kujdes nga sytë që ndriçojnë.", "You only see what is near you. Watch for glowing eyes." } },
            { "t_gate", new[] { "Dyert", "Doors" } }, { "d_gate", new[] { "Hapen dhe mbyllen vetë. Kur bëhen portokalli, janë gati të mbyllen.", "They open and close on their own. When they turn orange, they are about to shut." } },
        };
        public static string Get(string k, params object[] a) { string s = T[k][English ? 1 : 0]; return a.Length > 0 ? string.Format(s, a) : s; }
    }
}
