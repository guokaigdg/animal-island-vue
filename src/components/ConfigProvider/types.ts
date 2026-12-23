import type { ThemeMode } from '../../theme/algorithms';
import type { ThemeConfig } from '../../theme/createTheme';
import type { ThemeOptions } from '../../theme/useTheme';

export interface ConfigProviderProps extends ThemeOptions {
    /** Inherits the nearest provider or the document preference when omitted. */
    mode?: ThemeMode;
    theme?: ThemeConfig;
}
