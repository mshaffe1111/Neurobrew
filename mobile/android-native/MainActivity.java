package app.beantelligence.mobile;

import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.Window;
import android.webkit.WebView;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.WebViewListener;
import java.util.Locale;

public class MainActivity extends BridgeActivity {
    private static final int ESPRESSO_BAR_COLOR = Color.parseColor("#24170E");

    private double cachedTopDp = 0.0;
    private double cachedBottomDp = 0.0;
    private double cachedLeftDp = 0.0;
    private double cachedRightDp = 0.0;
    private View rootContentView = null;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(XBloomNativePlugin.class);
        super.onCreate(savedInstanceState);

        applyEspressoBarAppearance();

        if (this.bridge != null) {
            this.bridge.addWebViewListener(new WebViewListener() {
                @Override
                public void onPageLoaded(WebView webView) {
                    injectSafeAreaInsets();
                }
            });
        }

        rootContentView = findViewById(android.R.id.content);
        if (rootContentView != null) {
            rootContentView.setBackgroundColor(ESPRESSO_BAR_COLOR);
            ViewCompat.setOnApplyWindowInsetsListener(rootContentView, (v, windowInsets) -> {
                Insets bars = windowInsets.getInsets(
                    WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout()
                );
                Insets ime = windowInsets.getInsets(WindowInsetsCompat.Type.ime());

                float density = v.getResources().getDisplayMetrics().density;
                if (density <= 0f) {
                    density = 1f;
                }

                cachedTopDp = Math.round((bars.top / density) * 100.0) / 100.0;
                cachedBottomDp = Math.round((bars.bottom / density) * 100.0) / 100.0;
                cachedLeftDp = Math.round((bars.left / density) * 100.0) / 100.0;
                cachedRightDp = Math.round((bars.right / density) * 100.0) / 100.0;

                XBloomNativePlugin.updateSafeAreaInsets(
                    cachedTopDp, cachedBottomDp, cachedLeftDp, cachedRightDp
                );

                int imeOnlyBottom = Math.max(0, ime.bottom - bars.bottom);
                v.setPadding(0, 0, 0, imeOnlyBottom);

                injectSafeAreaInsets();
                return windowInsets;
            });
            ViewCompat.requestApplyInsets(rootContentView);
        }
    }

    @Override
    public void onResume() {
        super.onResume();
        applyEspressoBarAppearance();
        if (rootContentView != null) {
            ViewCompat.requestApplyInsets(rootContentView);
        }
        injectSafeAreaInsets();
    }

    @SuppressWarnings("deprecation")
    private void applyEspressoBarAppearance() {
        /* Android 15/16/17 (targetSdk 35+) Edge-to-Edge System Bar & Cutout Compliance:
           Keep dark #24170E backing behind transparent system bars with white icons. */
        Window window = getWindow();
        if (window == null) {
            return;
        }
        WindowCompat.setDecorFitsSystemWindows(window, false);
        if (Build.VERSION.SDK_INT < 35) {
            window.setStatusBarColor(ESPRESSO_BAR_COLOR);
            window.setNavigationBarColor(ESPRESSO_BAR_COLOR);
        }
        View decor = window.getDecorView();
        if (decor != null) {
            decor.setBackgroundColor(ESPRESSO_BAR_COLOR);
            WindowInsetsControllerCompat controller = WindowCompat.getInsetsController(window, decor);
            if (controller != null) {
                controller.setAppearanceLightStatusBars(false);
                controller.setAppearanceLightNavigationBars(false);
            }
        }
    }

    private void injectSafeAreaInsets() {
        if (this.bridge == null) {
            return;
        }
        final WebView webView = this.bridge.getWebView();
        if (webView == null) {
            return;
        }
        final String js = String.format(
            Locale.US,
            "(function(){try{var r=document.documentElement;if(!r)return;" +
            "var d={top:%.2f,bottom:%.2f,left:%.2f,right:%.2f,apiLevel:%d};" +
            "r.style.setProperty('--bt-native-top',d.top+'px');" +
            "r.style.setProperty('--bt-native-bottom',d.bottom+'px');" +
            "r.style.setProperty('--bt-native-left',d.left+'px');" +
            "r.style.setProperty('--bt-native-right',d.right+'px');" +
            "window.__btNativeInsets=d;" +
            "window.dispatchEvent(new CustomEvent('bt-native-insets',{detail:d}));" +
            "}catch(e){}})();",
            cachedTopDp, cachedBottomDp, cachedLeftDp, cachedRightDp, Build.VERSION.SDK_INT
        );
        webView.post(() -> webView.evaluateJavascript(js, null));
    }
}
