// Programme d'essai DS de Koalarcade : l'écran du haut prend une couleur par bouton, celui du bas montre où
// le doigt est posé, et la mémoire de la cartouche (comme dans un vrai jeu) dit si la sauvegarde a survécu.
#include <nds.h>
static void plein(u16 *e, u16 c) { for (int i = 0; i < 256 * 192; i++) e[i] = c | BIT(15); }
// Case mémoire que les codes de triche de l'essai viennent remplir : on la retrouve grâce au mot qui la précède.
volatile u32 __attribute__((used)) triche[2] = {0x4B54524B, 0};
int main(void) {
    videoSetMode(MODE_FB0); vramSetBankA(VRAM_A_LCD);
    videoSetModeSub(MODE_5_2D); vramSetBankC(VRAM_C_SUB_BG);
    int fond = bgInitSub(3, BgType_Bmp16, BgSize_B16_256x256, 0, 0); u16 *bas = bgGetGfxPtr(fond);
    lcdMainOnTop();
    u8 lu[4] = {0}, mot[4] = {'K', 'O', 'A', 'L'};
    sysSetCardOwner(BUS_OWNER_ARM9);
    cardReadEeprom(0, lu, 4, 2);
    int deja = lu[0] == 'K' && lu[1] == 'O' && lu[2] == 'A' && lu[3] == 'L', ecrit = deja;
    while (1) {
        swiWaitForVBlank(); scanKeys(); u32 k = keysHeld(); touchPosition t; touchRead(&t);
        u16 c = triche[0] && triche[1] ? triche[1] : RGB15(5, 5, 5);
#define S(m, R, V, B) if (k & (m)) c = RGB15(R, V, B);
        S(KEY_UP, 11, 0, 0) S(KEY_DOWN, 0, 11, 0) S(KEY_LEFT, 0, 0, 11) S(KEY_RIGHT, 11, 11, 0)
        S(KEY_A, 0, 27, 0) S(KEY_B, 27, 0, 0) S(KEY_X, 0, 0, 27) S(KEY_Y, 27, 27, 0) S(KEY_L, 27, 0, 27) S(KEY_R, 0, 27, 27) S(KEY_START, 30, 30, 30) S(KEY_SELECT, 30, 16, 0)
        // Ne redessiner que si quelque chose a changé : sinon l'image est prise en plein coloriage.
        static int avant = -1; static int ax = -1, ay = -1;
        int tx = (k & KEY_TOUCH) ? t.px : -1, ty = (k & KEY_TOUCH) ? t.py : -1;
        if (c == avant && tx == ax && ty == ay) goto suite;
        avant = c; ax = tx; ay = ty;
        plein(VRAM_A, c);
        plein(bas, deja ? RGB15(0, 0, 14) : RGB15(0, 0, 4));
        if (k & KEY_TOUCH) for (int y = t.py - 13; y < t.py + 13; y++) for (int x = t.px - 13; x < t.px + 13; x++) if (x >= 0 && x < 256 && y >= 0 && y < 192) bas[y * 256 + x] = 0xFFFF;
suite:
        // Un jeu écrit sa sauvegarde quand on le demande : ici, sur A.
        if (!ecrit && (k & KEY_A)) { cardWriteEeprom(0, mot, 4, 2); ecrit = 1; }
    }
}
