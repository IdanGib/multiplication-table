// The extension and privacy pages use only the chosen color theme.
import { applyTheme, loadSettings } from "./settings";

applyTheme(loadSettings().theme);
