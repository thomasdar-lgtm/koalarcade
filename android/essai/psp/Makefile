TARGET = KoalaPSP
OBJS = main.o
CFLAGS = -O2 -G0 -Wall -Wno-misleading-indentation
BUILD_PRX = 1
PSP_FW_VERSION = 500
LIBS =
EXTRA_TARGETS = EBOOT.PBP
PSP_EBOOT_TITLE = KoalaPSP
PSPSDK = $(shell psp-config --pspsdk-path)
include $(PSPSDK)/lib/build.mak
