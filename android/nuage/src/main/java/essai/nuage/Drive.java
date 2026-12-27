package essai.nuage;

import android.database.*;
import android.net.Uri;
import android.os.*;
import android.provider.DocumentsContract;
import android.provider.DocumentsContract.Document;
import android.provider.DocumentsContract.Root;
import android.provider.DocumentsProvider;
import android.util.Log;
import java.io.*;
import java.util.*;

/** Imite un service en ligne : chaque dossier répond d'abord « vide, je charge », puis se remplit après un délai. */
public class Drive extends DocumentsProvider {
    static final String[] RACINE = { Root.COLUMN_ROOT_ID, Root.COLUMN_TITLE, Root.COLUMN_DOCUMENT_ID, Root.COLUMN_FLAGS, Root.COLUMN_ICON };
    static final String[] DOC = { Document.COLUMN_DOCUMENT_ID, Document.COLUMN_DISPLAY_NAME, Document.COLUMN_MIME_TYPE, Document.COLUMN_SIZE, Document.COLUMN_LAST_MODIFIED, Document.COLUMN_FLAGS };
    final Set<String> prets = Collections.synchronizedSet(new HashSet<>());
    final Handler h = new Handler(Looper.getMainLooper());

    @Override public boolean onCreate() { return true; }
    @Override public Cursor queryRoots(String[] p) {
        MatrixCursor c = new MatrixCursor(p != null ? p : RACINE);
        c.newRow().add(Root.COLUMN_ROOT_ID, "r").add(Root.COLUMN_TITLE, "Faux Drive").add(Root.COLUMN_DOCUMENT_ID, "drive").add(Root.COLUMN_FLAGS, Root.FLAG_SUPPORTS_IS_CHILD).add(Root.COLUMN_ICON, android.R.drawable.ic_menu_upload);
        return c;
    }
    boolean dossier(String id) { try { return getContext().getAssets().list(id).length > 0; } catch (IOException e) { return false; } }
    void ligne(MatrixCursor c, String id) {
        boolean d = dossier(id); long t = 0;
        if (!d) try (InputStream i = getContext().getAssets().open(id)) { byte[] b = new byte[65536]; int n; while ((n = i.read(b)) > 0) t += n; } catch (IOException e) { Log.e("FauxDrive", id, e); }
        c.newRow().add(Document.COLUMN_DOCUMENT_ID, id).add(Document.COLUMN_DISPLAY_NAME, id.equals("drive") ? "Faux Drive" : id.substring(id.lastIndexOf('/') + 1))
            .add(Document.COLUMN_MIME_TYPE, d ? Document.MIME_TYPE_DIR : "application/octet-stream").add(Document.COLUMN_SIZE, t).add(Document.COLUMN_LAST_MODIFIED, 1700000000000L).add(Document.COLUMN_FLAGS, 0);
    }
    @Override public Cursor queryDocument(String id, String[] p) { MatrixCursor c = new MatrixCursor(p != null ? p : DOC); ligne(c, id); return c; }
    @Override public Cursor queryChildDocuments(String id, String[] p, String tri) {
        boolean pret = prets.contains(id); Bundle x = new Bundle(); x.putBoolean(DocumentsContract.EXTRA_LOADING, !pret);
        MatrixCursor c = new MatrixCursor(p != null ? p : DOC) { @Override public Bundle getExtras() { return x; } };
        Uri u = DocumentsContract.buildChildDocumentsUri("essai.nuage.documents", id); c.setNotificationUri(getContext().getContentResolver(), u);
        Log.i("FauxDrive", "LISTE " + id + " pret=" + pret);
        if (pret) {
            try { for (String n : getContext().getAssets().list(id)) ligne(c, id + "/" + n); } catch (IOException e) { throw new RuntimeException(e); }
            h.postDelayed(() -> prets.remove(id), 4000); // plus tard, le service rechargera
        } else h.postDelayed(() -> { prets.add(id); getContext().getContentResolver().notifyChange(u, null); }, 1500);
        return c;
    }
    @Override public boolean isChildDocument(String p, String id) { return id.equals(p) || id.startsWith(p + "/"); }
    @Override public ParcelFileDescriptor openDocument(String id, String mode, CancellationSignal s) throws FileNotFoundException {
        Log.i("FauxDrive", "OUVRE " + id);
        try {
            ParcelFileDescriptor[] t = ParcelFileDescriptor.createPipe();
            new Thread(() -> { try (InputStream i = getContext().getAssets().open(id); OutputStream o = new ParcelFileDescriptor.AutoCloseOutputStream(t[1])) { byte[] b = new byte[4096]; int n; while ((n = i.read(b)) > 0) { o.write(b, 0, n); Thread.sleep(60); } } catch (Exception e) { Log.e("FauxDrive", id, e); } }).start();
            return t[0];
        } catch (IOException e) { throw new FileNotFoundException(e.getMessage()); }
    }
}
