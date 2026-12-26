// Menuja "Almost Caught" në Unity: konfiguron projektin dhe ndërton për dyqanet.
using System.IO;
using UnityEditor;
using UnityEditor.Build;
using UnityEditor.SceneManagement;
using UnityEngine;

public class MacjaTextures : AssetPostprocessor
{
    void OnPreprocessTexture()
    {
        if (!assetPath.StartsWith("Assets/Resources/")) return;
        var t = (TextureImporter)assetImporter; t.npotScale = TextureImporterNPOTScale.None; t.mipmapEnabled = assetPath.Contains("/Sprites/") && !assetPath.Contains("title");
        t.alphaIsTransparency = true; t.wrapMode = TextureWrapMode.Clamp; t.maxTextureSize = 2048; t.textureCompression = TextureImporterCompression.Uncompressed;
    }
}

public static class AlmostCaughtBuild
{
    const string Scene = "Assets/Scenes/Loja.unity", Id = "com.erieta.almostcaught";

    [MenuItem("Almost Caught/1. Konfiguro projektin")]
    public static void Configure()
    {
        if (!File.Exists(Scene)) { Directory.CreateDirectory("Assets/Scenes"); var s = EditorSceneManager.NewScene(NewSceneSetup.DefaultGameObjects, NewSceneMode.Single); EditorSceneManager.SaveScene(s, Scene); }
        else EditorSceneManager.OpenScene(Scene);
        EditorBuildSettings.scenes = new[] { new EditorBuildSettingsScene(Scene, true) };
        PlayerSettings.productName = "Almost Caught"; PlayerSettings.companyName = "Erieta"; PlayerSettings.bundleVersion = "1.0.0";
        PlayerSettings.defaultInterfaceOrientation = UIOrientation.Portrait;
        foreach (var t in new[] { NamedBuildTarget.Android, NamedBuildTarget.iOS }) { PlayerSettings.SetApplicationIdentifier(t, Id); PlayerSettings.SetScriptingBackend(t, ScriptingImplementation.IL2CPP); }
        PlayerSettings.Android.targetArchitectures = AndroidArchitecture.ARM64 | AndroidArchitecture.ARMv7; PlayerSettings.Android.targetSdkVersion = (AndroidSdkVersions)36;
        PlayerSettings.iOS.targetDevice = iOSTargetDevice.iPhoneOnly;
        var icon = AssetDatabase.LoadAssetAtPath<Texture2D>("Assets/Resources/icon.png"); PlayerSettings.SetIcons(NamedBuildTarget.Unknown, new[] { icon }, IconKind.Any);
        // Loja përdor sistemin klasik të komandave (Input Manager)
        var ps = new SerializedObject(AssetDatabase.LoadAllAssetsAtPath("ProjectSettings/ProjectSettings.asset")[0]); var ih = ps.FindProperty("activeInputHandler");
        if (ih != null && ih.intValue != 0) { ih.intValue = 0; ps.ApplyModifiedProperties(); Debug.LogWarning("U ndryshua Active Input Handling: mbyll dhe hap Unity një herë."); }
        AssetDatabase.SaveAssets(); Debug.Log("Gati. Shtyp Play për ta provuar lojën.");
    }
    static void Build(BuildTarget t, string path)
    {
        Configure(); Directory.CreateDirectory("Build"); var r = BuildPipeline.BuildPlayer(new[] { Scene }, path, t, BuildOptions.None);
        Debug.Log("Ndërtimi: " + r.summary.result + " → " + path); EditorUtility.RevealInFinder(path);
    }
    [MenuItem("Almost Caught/2. APK për provë në telefon")] public static void Apk() { EditorUserBuildSettings.buildAppBundle = false; Build(BuildTarget.Android, "Build/AlmostCaught.apk"); }
    [MenuItem("Almost Caught/3. AAB për Google Play")] public static void Aab() { EditorUserBuildSettings.buildAppBundle = true; Build(BuildTarget.Android, "Build/AlmostCaught.aab"); }
    [MenuItem("Almost Caught/4. Projekti Xcode për App Store")] public static void Ios() { Build(BuildTarget.iOS, "Build/iOS"); }
}
