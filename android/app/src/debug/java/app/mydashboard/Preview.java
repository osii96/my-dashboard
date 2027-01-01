package app.mydashboard;
import android.app.Activity;
import android.os.Bundle;
import android.view.View;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
public class Preview extends Activity {
    @Override protected void onCreate(Bundle b) {
        super.onCreate(b); LinearLayout l = new LinearLayout(this); l.setOrientation(LinearLayout.VERTICAL); l.setBackgroundColor(0xFF8899AA); float d = getResources().getDisplayMetrics().density; l.setPadding((int) (16 * d), (int) (48 * d), 0, 0);
        int[][] z = {{340, 150, R.layout.widget, 4}, {340, 64, R.layout.widget_row, 4}, {160, 64, R.layout.widget_row, 2}, {160, 160, R.layout.widget, 4}, {340, 110, R.layout.widget, 4}};
        for (int[] s : z) { FrameLayout f = new FrameLayout(this); View v = Widget.view(this, Widget.read(this), s[2], s[3]).apply(this, f); f.addView(v, -1, -1); LinearLayout.LayoutParams p = new LinearLayout.LayoutParams((int) (s[0] * d), (int) (s[1] * d)); p.bottomMargin = (int) (16 * d); l.addView(f, p); }
        setContentView(l);
    }
}
