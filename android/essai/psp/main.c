// Programme d'essai PSP de Koalarcade : le haut de l'écran prend une couleur par bouton ou par direction du stick,
// le bas devient bleu vif si une sauvegarde faite avant (rond) a survécu.
#include <pspkernel.h>
#include <pspdisplay.h>
#include <pspctrl.h>
#include <pspiofilemgr.h>
PSP_MODULE_INFO("KoalaPSP", 0, 1, 0);
PSP_MAIN_THREAD_ATTR(THREAD_ATTR_USER);
#define C(r, v, b) (0xFF000000u | ((b) << 16) | ((v) << 8) | (r))
#define DOSSIER "ms0:/PSP/SAVEDATA/KOALA0001"
static unsigned *const image[2] = {(unsigned *)0x44000000, (unsigned *)0x44088000};
int main(void) {
    int n = 0, f = sceIoOpen(DOSSIER "/DATA.BIN", PSP_O_RDONLY, 0777); char lu[4] = {0};
    if (f >= 0) { sceIoRead(f, lu, 4); sceIoClose(f); }
    int deja = lu[0] == 'K' && lu[1] == 'O' && lu[2] == 'A' && lu[3] == 'L', ecrit = deja;
    sceDisplaySetMode(0, 480, 272); sceCtrlSetSamplingCycle(0); sceCtrlSetSamplingMode(PSP_CTRL_MODE_ANALOG);
    while (1) {
        SceCtrlData d; sceCtrlReadBufferPositive(&d, 1); unsigned b = d.Buttons, c = C(40, 40, 40);
        if (d.Lx > 200) c = C(160, 80, 0); if (d.Lx < 56) c = C(0, 80, 160); if (d.Ly < 56) c = C(160, 0, 80); if (d.Ly > 200) c = C(80, 160, 80);
        if (b & PSP_CTRL_UP) c = C(90, 0, 0); if (b & PSP_CTRL_DOWN) c = C(0, 90, 0); if (b & PSP_CTRL_LEFT) c = C(0, 0, 90); if (b & PSP_CTRL_RIGHT) c = C(90, 90, 0);
        if (b & PSP_CTRL_CIRCLE) c = C(0, 220, 0); if (b & PSP_CTRL_CROSS) c = C(220, 0, 0); if (b & PSP_CTRL_TRIANGLE) c = C(0, 0, 220); if (b & PSP_CTRL_SQUARE) c = C(220, 220, 0);
        if (b & PSP_CTRL_LTRIGGER) c = C(220, 0, 220); if (b & PSP_CTRL_RTRIGGER) c = C(0, 220, 220); if (b & PSP_CTRL_START) c = C(240, 240, 240); if (b & PSP_CTRL_SELECT) c = C(240, 130, 0);
        unsigned *e = image[n]; for (int y = 0; y < 272; y++) for (int x = 0; x < 480; x++) e[y * 512 + x] = y < 136 ? c : deja ? C(0, 0, 112) : C(0, 0, 32);
        if (!ecrit && (b & PSP_CTRL_CIRCLE)) {
            sceIoMkdir("ms0:/PSP", 0777); sceIoMkdir("ms0:/PSP/SAVEDATA", 0777); sceIoMkdir(DOSSIER, 0777);
            f = sceIoOpen(DOSSIER "/DATA.BIN", PSP_O_WRONLY | PSP_O_CREAT | PSP_O_TRUNC, 0777); if (f >= 0) { sceIoWrite(f, "KOAL", 4); sceIoClose(f); ecrit = 1; }
        }
        sceDisplayWaitVblankStart(); sceDisplaySetFrameBuf((void *)((unsigned)e & ~0x40000000u), 512, PSP_DISPLAY_PIXEL_FORMAT_8888, PSP_DISPLAY_SETBUF_NEXTFRAME); n ^= 1;
    }
}
