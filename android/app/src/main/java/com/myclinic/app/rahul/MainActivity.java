package com.myclinic.app.rahul;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(NativeFileHelperPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
