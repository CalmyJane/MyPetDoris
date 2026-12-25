package com.calmyjane.doris;

import androidx.browser.trusted.TrustedWebActivityDisplayMode;

import com.google.androidbrowserhelper.trusted.LauncherActivity;

public class MainActivity extends LauncherActivity {
    /**
     * Full screen from the first moment, also around the camera hole. "Sticky": when someone
     * swipes at the edge the system bars show faintly for a moment and go away by themselves.
     */
    @Override
    protected TrustedWebActivityDisplayMode getDisplayMode() {
        return new TrustedWebActivityDisplayMode.ImmersiveMode(
                true, 1 /* LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES */);
    }
}
