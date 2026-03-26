import React, { useEffect, useState } from 'react';
import { db } from '../firebase';
import { ref, get, set } from 'firebase/database';
import {
  Box,
  Typography,
  TextField,
  Button,
  Paper,
  CircularProgress,
  Snackbar,
  Alert,
  Card,
  CardContent,
  InputAdornment,
  Fade,
  IconButton,
} from '@mui/material';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import {
  Save as SaveIcon,
  NotificationsActive as NotificationsIcon,
  Settings as SettingsIcon,
  CheckCircle as CheckCircleIcon,
  Brightness4 as Brightness4Icon,
  Brightness7 as Brightness7Icon,
} from '@mui/icons-material';

const buildAdminTheme = (isDark) => createTheme({
  palette: {
    mode: isDark ? 'dark' : 'light',
    primary:    { main: '#00a844' },
    secondary:  { main: '#d32f2f' },
    background: isDark
      ? { default: '#071208', paper: 'rgba(13,31,18,0.97)' }
      : { default: '#f0faf4', paper: '#ffffff' },
    success: { main: '#2e7d32' },
  },
  typography: {
    fontSize: 15,
    body1: { fontSize: '1rem',    lineHeight: 1.65 },
    body2: { fontSize: '0.96rem', lineHeight: 1.6  },
    button: { fontSize: '0.97rem', fontWeight: 700 },
    h4: { fontSize: '1.6rem', fontWeight: 800 },
    h6: { fontSize: '1.1rem', fontWeight: 700 },
  },
  components: {
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          border: isDark ? '1px solid rgba(0,200,80,0.15)' : '1px solid rgba(0,150,60,0.2)',
          boxShadow: isDark ? '0 4px 24px rgba(0,0,0,0.5)' : '0 4px 24px rgba(0,80,30,0.1)',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 14,
          border: isDark ? '1px solid rgba(0,200,80,0.12)' : '1px solid rgba(0,150,60,0.18)',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: { borderRadius: 10, textTransform: 'none', fontWeight: 700 },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        input: { fontSize: '1rem' },
      },
    },
    MuiInputLabel: {
      styleOverrides: {
        root: { fontSize: '0.95rem' },
      },
    },
  },
});

export default function PainelAdmin() {
  const [limite, setLimite] = useState(10);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [isDark, setIsDark] = useState(true);
  const adminTheme = React.useMemo(() => buildAdminTheme(isDark), [isDark]);

  useEffect(() => {
    const limiteRef = ref(db, 'configuracoes/limite_alerta');
    get(limiteRef).then(snapshot => {
      if (snapshot.exists()) setLimite(snapshot.val());
      setLoading(false);
    }).catch(error => {
      console.error('Erro ao buscar limite:', error);
      setMsg('❌ Erro ao carregar limite.');
      setSnackbarOpen(true);
      setLoading(false);
    });
  }, []);

  const atualizarLimite = async () => {
    if (limite < 1) {
      setMsg('⚠️ O limite deve ser maior que 0.');
      setSnackbarOpen(true);
      return;
    }
    setLoading(true);
    try {
      await set(ref(db, 'configuracoes/limite_alerta'), parseInt(limite));
      setMsg('✅ Limite atualizado com sucesso.');
      setSnackbarOpen(true);
    } catch (error) {
      setMsg('❌ Erro ao atualizar limite.');
      setSnackbarOpen(true);
    } finally {
      setLoading(false);
    }
  };

  const handleCloseSnackbar = () => { setSnackbarOpen(false); setMsg(''); };

  if (loading && !msg) {
    return (
      <ThemeProvider theme={adminTheme}>
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', bgcolor: 'background.default' }}>
          <CircularProgress color="primary" size={48} />
          <Typography variant="body1" sx={{ ml: 2, fontWeight: 600 }}>
            Carregando configurações...
          </Typography>
        </Box>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider theme={adminTheme}>
      <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', p: { xs: 2, md: 4 } }}>

        {/* Botão alternar tema */}
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
          <IconButton
            onClick={() => setIsDark(v => !v)}
            sx={{
              bgcolor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,100,40,0.1)',
              border: isDark ? '1.5px solid rgba(255,255,255,0.2)' : '1.5px solid rgba(0,150,60,0.3)',
              borderRadius: 2, px: 1.5, py: 1,
              display: 'flex', alignItems: 'center', gap: 1,
            }}
          >
            {isDark
              ? <Brightness7Icon sx={{ fontSize: 22, color: '#ffd54f' }} />
              : <Brightness4Icon sx={{ fontSize: 22, color: '#0a5c2a' }} />
            }
            <Typography sx={{ fontSize: '0.9rem', fontWeight: 700 }}>
              {isDark ? 'Modo Claro' : 'Modo Escuro'}
            </Typography>
          </IconButton>
        </Box>

        <Fade in={true} timeout={1000}>
          <Paper elevation={3} sx={{ maxWidth: 640, mx: 'auto', p: { xs: 3, md: 5 } }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
              <SettingsIcon color="primary" sx={{ fontSize: 44, mr: 2 }} />
              <Typography variant="h4" component="h1" sx={{ color: 'primary.main' }}>
                Painel de Administração
              </Typography>
            </Box>

            <Card elevation={2} sx={{ mb: 4 }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" sx={{ mb: 2.5, display: 'flex', alignItems: 'center', gap: 1 }}>
                  <NotificationsIcon color="secondary" sx={{ fontSize: 26 }} />
                  Configuração de Alertas
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
                  <TextField
                    label="Limite de Casos para Alerta"
                    type="number"
                    value={limite}
                    onChange={e => setLimite(e.target.value)}
                    variant="outlined"
                    size="medium"
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <NotificationsIcon sx={{ color: 'text.secondary' }} />
                        </InputAdornment>
                      ),
                      inputProps: { min: 1 },
                    }}
                    sx={{ width: { xs: '100%', sm: 240 } }}
                    helperText="Número mínimo de casos para enviar alerta"
                  />
                  <Button
                    variant="contained"
                    color="primary"
                    size="large"
                    startIcon={loading ? <CircularProgress size={22} color="inherit" /> : <SaveIcon />}
                    onClick={atualizarLimite}
                    disabled={loading}
                    sx={{ py: 1.4, px: 3, fontSize: '1rem' }}
                  >
                    Atualizar
                  </Button>
                </Box>
              </CardContent>
            </Card>

            <Typography variant="body1" color="text.secondary" sx={{ textAlign: 'center', lineHeight: 1.7 }}>
              Gerencie o limite de casos para disparar alertas automáticos do sistema de monitoramento epidemiológico.
            </Typography>
          </Paper>
        </Fade>

        <Snackbar
          open={snackbarOpen}
          autoHideDuration={3000}
          onClose={handleCloseSnackbar}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        >
          <Alert
            severity={msg.includes('Erro') ? 'error' : 'success'}
            sx={{ width: '100%', fontSize: '0.95rem' }}
            icon={msg.includes('Erro') ? <NotificationsIcon /> : <CheckCircleIcon />}
            onClose={handleCloseSnackbar}
          >
            {msg}
          </Alert>
        </Snackbar>
      </Box>
    </ThemeProvider>
  );
}