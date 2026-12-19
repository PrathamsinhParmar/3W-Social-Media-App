import { createTheme } from '@mui/material/styles';

/**
 * Centralized design tokens and theme factory for Light & Dark modes.
 * All colors, gradients, radii, shadows, and typography live here.
 */
const shared = {
  radii: {
    card: 14,
    input: 12,
    media: 12,
    button: 9999,
    pill: 9999,
  },
  fonts: {
    family: "'Lato', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  },
};

const modePalettes = {
  light: {
    primaryMain: '#0A66FF',
    primaryDark: '#0052D6',
    primaryLight: '#EBF3FF',
    primaryGradient: 'linear-gradient(135deg, #0A66FF 0%, #2563EB 100%)',
    primaryGradientHover: 'linear-gradient(135deg, #0052D6 0%, #1D4ED8 100%)',
    avatarGradient: 'linear-gradient(135deg, #F59E0B 0%, #3B82F6 100%)',
    likedRed: '#E53935',
    likedBg: 'rgba(229, 57, 53, 0.08)',
    pageBg: '#F3F6FB',
    cardBg: '#FFFFFF',
    inputBg: '#F8FAFC',
    textPrimary: '#111827',
    textSecondary: '#6B7280',
    textMuted: '#9CA3AF',
    divider: '#EAECEF',
    success: '#10B981',
    warningText: '#D97706',
    amberBg: '#FFFBEB',
    amberBorder: '#FDE68A',
    amberPillBg: '#F59E0B',
    lavenderBg: '#F5F3FF',
    lavenderBorder: '#DDD6FE',
    lavenderText: '#6D28D9',
    error: '#EF4444',
    disabledBg: '#D1D5DB',
    disabledText: '#FFFFFF',
    cardShadow: '0 1px 6px rgba(17, 24, 39, 0.04)',
    navShadow: '0 1px 4px rgba(17, 24, 39, 0.06)',
  },
  dark: {
    primaryMain: '#2563EB',
    primaryDark: '#1D4ED8',
    primaryLight: '#17253D',
    primaryGradient: 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)',
    primaryGradientHover: 'linear-gradient(135deg, #1D4ED8 0%, #1E40AF 100%)',
    avatarGradient: 'linear-gradient(135deg, #F59E0B 0%, #3B82F6 100%)',
    likedRed: '#F87171',
    likedBg: 'rgba(248, 113, 113, 0.14)',
    pageBg: '#111214',
    cardBg: '#1A1B1E',
    inputBg: '#222428',
    textPrimary: '#F3F4F6',
    textSecondary: '#9CA3AF',
    textMuted: '#6B7280',
    divider: '#2E3035',
    success: '#10B981',
    warningText: '#D97706',
    amberBg: '#1E2235',
    amberBorder: '#3B4263',
    amberPillBg: '#F59E0B',
    lavenderBg: '#231E30',
    lavenderBorder: '#43385C',
    lavenderText: '#E9D5FF',
    error: '#F87171',
    disabledBg: '#26282D',
    disabledText: '#9CA3AF',
    cardShadow: '0 2px 10px rgba(0, 0, 0, 0.4)',
    navShadow: '0 1px 4px rgba(0, 0, 0, 0.45)',
  },
};

export const createAppTheme = (mode = 'light') => {
  const colors = modePalettes[mode] || modePalettes.light;

  return createTheme({
    palette: {
      mode,
      primary: {
        main: colors.primaryMain,
        dark: colors.primaryDark,
        light: colors.primaryLight,
      },
      secondary: {
        main: colors.lavenderText,
        light: colors.lavenderBg,
      },
      error: {
        main: colors.error,
      },
      success: {
        main: colors.success,
      },
      background: {
        default: colors.pageBg,
        paper: colors.cardBg,
      },
      text: {
        primary: colors.textPrimary,
        secondary: colors.textSecondary,
      },
      divider: colors.divider,
      custom: {
        primaryGradient: colors.primaryGradient,
        primaryGradientHover: colors.primaryGradientHover,
        avatarGradient: colors.avatarGradient,
        likedRed: colors.likedRed,
        likedBg: colors.likedBg,
        inputBg: colors.inputBg,
        textMuted: colors.textMuted,
        cardShadow: colors.cardShadow,
        mediaRadius: shared.radii.media,
        amberBg: colors.amberBg,
        amberBorder: colors.amberBorder,
        amberPillBg: colors.amberPillBg,
        warningText: colors.warningText,
        lavenderBg: colors.lavenderBg,
        lavenderBorder: colors.lavenderBorder,
        lavenderText: colors.lavenderText,
      },
    },
    shape: {
      borderRadius: shared.radii.card,
    },
    typography: {
      fontFamily: shared.fonts.family,
      h5: {
        fontSize: '1.45rem',
        fontWeight: 700,
        lineHeight: 1.25,
        letterSpacing: '-0.015em',
      },
      h6: {
        fontSize: '1.125rem',
        fontWeight: 700,
        lineHeight: 1.3,
        letterSpacing: '-0.01em',
      },
      subtitle1: {
        fontSize: '0.95rem',
        fontWeight: 700,
        lineHeight: 1.3,
      },
      subtitle2: {
        fontSize: '0.875rem',
        fontWeight: 700,
        lineHeight: 1.3,
      },
      body1: {
        fontSize: '0.9375rem',
        fontWeight: 400,
        lineHeight: 1.55,
        color: colors.textPrimary,
      },
      body2: {
        fontSize: '0.85rem',
        fontWeight: 400,
        lineHeight: 1.5,
        color: colors.textSecondary,
      },
      caption: {
        fontSize: '0.75rem',
        fontWeight: 400,
        lineHeight: 1.35,
      },
      button: {
        fontSize: '0.85rem',
        textTransform: 'none',
        fontWeight: 700,
      },
    },
    components: {
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: shared.radii.card,
            boxShadow: colors.cardShadow,
            border: `1px solid ${colors.divider}`,
            backgroundImage: 'none',
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: shared.radii.button,
            minHeight: 36,
            paddingInline: 16,
          },
          containedPrimary: {
            background: colors.primaryGradient,
            boxShadow: 'none',
            '&:hover': {
              background: colors.primaryGradientHover,
              boxShadow: '0 4px 10px rgba(10, 102, 255, 0.25)',
            },
            '&.Mui-disabled': {
              background: colors.disabledBg,
              color: colors.disabledText,
            },
          },
        },
      },
      MuiIconButton: {
        styleOverrides: {
          root: {
            minWidth: 40,
            minHeight: 40,
          },
        },
      },
      MuiTextField: {
        styleOverrides: {
          root: {
            '& .MuiOutlinedInput-root': {
              borderRadius: shared.radii.input,
              backgroundColor: colors.inputBg,
              '& fieldset': {
                borderColor: colors.divider,
              },
              '&:hover fieldset': {
                borderColor: colors.primaryMain,
              },
            },
          },
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: {
            borderRadius: shared.radii.card,
            backgroundImage: 'none',
          },
        },
      },
      MuiAppBar: {
        styleOverrides: {
          root: {
            backgroundColor: colors.cardBg,
            color: colors.textPrimary,
            boxShadow: colors.navShadow,
            borderBottom: `1px solid ${colors.divider}`,
            backgroundImage: 'none',
          },
        },
      },
      MuiBottomNavigation: {
        styleOverrides: {
          root: {
            height: 60,
            backgroundColor: mode === 'dark' ? '#18191C' : colors.primaryMain,
            borderTop: mode === 'dark' ? `1px solid ${colors.divider}` : 'none',
          },
        },
      },
    },
  });
};

export default createAppTheme('light');
