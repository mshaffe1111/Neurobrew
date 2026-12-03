package app.beantelligence.mobile;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(XBloomNativePlugin.class);
        super.onCreate(savedInstanceState);
    }
}
