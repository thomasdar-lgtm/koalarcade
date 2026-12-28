// Programme d'essai 3DS de Koalarcade : l'écran du haut prend une couleur par bouton,
// celui du bas montre où le doigt est posé, et un fichier dit si la sauvegarde a survécu.
#include <3ds.h>
#include <stdio.h>
static void plein(gfxScreen_t e, int l, u8 r, u8 v, u8 b) {
    u8 *f = gfxGetFramebuffer(e, GFX_LEFT, NULL, NULL);
    for (int i = 0; i < l * 240; i++) { f[i*3] = b; f[i*3+1] = v; f[i*3+2] = r; }
}
static void carre(int x, int y, int t, u8 r, u8 v, u8 b) {
    u8 *f = gfxGetFramebuffer(GFX_BOTTOM, GFX_LEFT, NULL, NULL);
    for (int i = x - t; i < x + t; i++) for (int j = y - t; j < y + t; j++) if (i >= 0 && i < 320 && j >= 0 && j < 240) {
        int p = (i * 240 + 239 - j) * 3; f[p] = b; f[p+1] = v; f[p+2] = r;
    }
}
int main(void) {
    gfxInitDefault(); gfxSetScreenFormat(GFX_TOP, GSP_BGR8_OES); gfxSetScreenFormat(GFX_BOTTOM, GSP_BGR8_OES);
    int deja = 0; FILE *f = fopen("sdmc:/koala3ds.txt", "r"); if (f) { deja = 1; fclose(f); }
    f = fopen("sdmc:/koala3ds.txt", "w"); if (f) { fputs("vu", f); fclose(f); }
    while (aptMainLoop()) {
        hidScanInput(); u32 k = hidKeysHeld(); circlePosition c; hidCircleRead(&c); touchPosition t; hidTouchRead(&t);
        u8 r = 40, v = 40, b = 40;
#define S(m, R, V, B) if (k & (m)) { r = R; v = V; b = B; }
        S(KEY_DUP, 90, 0, 0) S(KEY_DDOWN, 0, 90, 0) S(KEY_DLEFT, 0, 0, 90) S(KEY_DRIGHT, 90, 90, 0)
        if (c.dx > 80) { r = 160; v = 80; b = 0; } if (c.dx < -80) { r = 0; v = 80; b = 160; } if (c.dy > 80) { r = 160; v = 0; b = 80; } if (c.dy < -80) { r = 80; v = 160; b = 80; }
        S(KEY_A, 0, 220, 0) S(KEY_B, 220, 0, 0) S(KEY_X, 0, 0, 220) S(KEY_Y, 220, 220, 0) S(KEY_L, 220, 0, 220) S(KEY_R, 0, 220, 220) S(KEY_START, 240, 240, 240) S(KEY_SELECT, 240, 130, 0)
        plein(GFX_TOP, 400, r, v, b);
        plein(GFX_BOTTOM, 320, 0, 0, deja ? 110 : 30);
        if (k & KEY_TOUCH) carre(t.px, t.py, 16, 255, 255, 255);
        gfxFlushBuffers(); gfxSwapBuffers(); gspWaitForVBlank();
    }
    gfxExit(); return 0;
}
