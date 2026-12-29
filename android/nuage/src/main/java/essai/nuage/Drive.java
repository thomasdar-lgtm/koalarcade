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
    // Le « serveur » gagne des jeux quand l'essai change le réglage koala_nuage. Comme le vrai Drive, on répond avec la liste en mémoire :
    // à 1, elle se met à jour peu après une lecture ; à 2, seulement si l'appli demande une liste fraîche.
    static final String JR = "drive/Roms/Jeux Rétro";
    static final Object[][] AJOUTS = { { 1, JR + "/NES", "Nouveau Jeu.nes", 40976L }, { 1, JR, "Nintendo DS", 0L }, { 1, JR + "/Nintendo DS", "Nouvelle Cartouche.nds", 16777216L }, { 2, JR + "/NES", "Encore Un.nes", 40976L } };
    final Map<String, Integer> connu = Collections.synchronizedMap(new HashMap<>());
    int serveur() { return android.provider.Settings.Global.getInt(getContext().getContentResolver(), "koala_nuage", 0); }
    void majDans(String id, long ms) {
        Uri u = DocumentsContract.buildChildDocumentsUri("essai.nuage.documents", id);
        h.postDelayed(() -> { int s = serveur(); Integer a = connu.put(id, s); if ((a == null || a != s) && s != 3) { Log.i("FauxDrive", "MAJ " + id + " " + s); getContext().getContentResolver().notifyChange(u, null); } }, ms);
    }
    @Override public boolean refresh(Uri uri, Bundle args, CancellationSignal s) { String id = DocumentsContract.getDocumentId(uri); Log.i("FauxDrive", "FRAIS " + id); if (serveur() == 3) return false; majDans(id, 9000); return true; }
    // À 3 : le service ne sait pas rafraîchir et ne prévient de rien ; sa liste finit par changer toute seule. Seule une pochette arrive.
    static final String CACHE = JR + "/Pochettes/Game Boy Color";
    Object[] ajout(String id) { for (Object[] a : AJOUTS) if (id.equals(a[1] + "/" + a[2])) return a; return null; }
    boolean dossier(String id) { Object[] a = ajout(id); if (a != null) return (Long) a[3] == 0; try { return getContext().getAssets().list(id).length > 0; } catch (IOException e) { return false; } }
    void ligne(MatrixCursor c, String id) {
        boolean d = dossier(id); long t = 0; Object[] neuf = ajout(id); if (neuf != null) t = (Long) neuf[3];
        if (!d && neuf == null) try (InputStream i = getContext().getAssets().open(id)) { byte[] b = new byte[65536]; int n; while ((n = i.read(b)) > 0) t += n; } catch (IOException e) { Log.e("FauxDrive", id, e); }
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
            Integer v = connu.get(id); if (v == null) { v = ajout(id) != null ? serveur() : 0; connu.put(id, v); }
            if (serveur() == 1 && v != 1) majDans(id, 9000);
            if (serveur() == 3 && v != 3) majDans(id, 14000);
            final int vu = v;
            for (Object[] a : AJOUTS) if (a[1].equals(id) && (Integer) a[0] <= v) ligne(c, id + "/" + a[2]);
            if (ajout(id) == null) try { for (String n : getContext().getAssets().list(id)) if (vu >= 3 || !CACHE.equals(id + "/" + n)) ligne(c, id + "/" + n); } catch (IOException e) { throw new RuntimeException(e); }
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
