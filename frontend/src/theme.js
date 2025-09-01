import { createTheme } from '@mui/material/styles';
import { blue, green, yellow, red, purple, grey } from '@mui/material/colors';

const theme = createTheme({
  palette: {
    primary: {
      main: blue[700], // A professional, soothing blue
      light: blue[400],
      dark: blue[900],
    },
    secondary: {
      main: purple[500], // A complementary purple
      light: purple[300],
      dark: purple[700],
    },
    error: {
      main: red[700], // For critical/alert
    },
    warning: {
      main: yellow[700], // For caution/warning
    },
    success: {
      main: green[700], // For positive sentiment
    },
    info: {
      main: blue[500], // General info, can be a lighter blue
    },
    text: {
      primary: grey[900],
      secondary: grey[700],
    },
    background: {
      default: grey[50],
      paper: '#ffffff',
    },
  },
  typography: {
    fontFamily: 'Roboto, Arial, sans-serif',
    h4: {
      fontWeight: 600,
    },
  },
  components: {
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: blue[800], // Slightly darker blue for AppBar
        },
      },
    },
  },
});

export default theme;
