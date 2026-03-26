"use client";

import Link from 'next/link';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase';
import {
  AppBar, Toolbar, Typography, Button, IconButton, Box, Divider,
  useMediaQuery, useTheme, Menu, MenuItem, ListItemIcon, ListItemText, Stack, Chip
} from '@mui/material';
import LocationOn from '@mui/icons-material/LocationOn';
import SettingsIcon from '@mui/icons-material/Settings';
import LogoutIcon from '@mui/icons-material/Logout';
import BiotechIcon from '@mui/icons-material/Biotech';
import MenuIcon from '@mui/icons-material/Menu';
import ShieldIcon from '@mui/icons-material/Shield';
import { useState } from 'react';

export default function Navbar() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);
  const isDark = theme.palette.mode === 'dark';

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => setAnchorEl(event.currentTarget);
  const handleMenuClose = () => setAnchorEl(null);
  const logout = () => { signOut(auth); handleMenuClose(); };

  const appBarBg = isDark
    ? 'linear-gradient(90deg, rgba(0,20,10,0.97) 0%, rgba(0,40,20,0.97) 50%, rgba(0,60,30,0.95) 100%)'
    : 'linear-gradient(90deg, rgba(240,255,245,0.97) 0%, rgba(220,255,235,0.97) 50%, rgba(200,250,220,0.95) 100%)';
  const borderColor = isDark ? 'rgba(0,200,100,0.2)' : 'rgba(0,150,70,0.3)';
  const titleColor = isDark ? '#6dffa0' : '#0a5c2a';
  const captionColor = isDark ? '#a8ffc4' : '#1b6b35';
  const btnColor = isDark ? '#fff' : '#0a2e14';
  const btnBorder = isDark ? 'rgba(0,180,80,0.3)' : 'rgba(0,140,60,0.35)';
  const btnBg = isDark ? 'rgba(0,180,80,0.15)' : 'rgba(0,160,70,0.1)';
  const logoutBorder = isDark ? 'rgba(239,83,80,0.3)' : 'rgba(200,0,0,0.3)';
  const logoutBg = isDark ? 'rgba(239,83,80,0.15)' : 'rgba(239,83,80,0.08)';
  const logoutColor = isDark ? '#fff' : '#b71c1c';

  return (
    <AppBar
      position="fixed"
      sx={{
        background: appBarBg,
        boxShadow: `0 4px 20px ${isDark ? 'rgba(0,180,80,0.2)' : 'rgba(0,120,50,0.15)'}`,
        borderBottom: `1px solid ${borderColor}`,
        backdropFilter: 'blur(8px)',
      }}
    >
      <Toolbar sx={{ width: '99%', maxWidth: 'none', px: { xs: 2, sm: 4, md: 1 }, py: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexShrink: 0 }}>
          <IconButton
            component={Link} href="/"
            sx={{
              bgcolor: isDark ? 'rgba(0,180,80,0.15)' : 'rgba(0,150,60,0.1)',
              border: `1px solid ${btnBorder}`,
              borderRadius: 2, p: 1,
              '&:hover': { bgcolor: isDark ? 'rgba(0,180,80,0.25)' : 'rgba(0,150,60,0.2)' },
            }}
          >
            <BiotechIcon sx={{ color: titleColor, fontSize: 30 }} />
          </IconButton>
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 800,
                  background: isDark
                    ? 'linear-gradient(90deg, #ffffff, #6dffa0)'
                    : 'linear-gradient(90deg, #0a2e14, #0a8c3c)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  fontSize: { xs: '1.15rem', sm: '1.4rem' },
                  lineHeight: 1.2,
                }}
              >
                SIGES
              </Typography>
              <Chip
                label="Uíge"
                size="small"
                icon={<ShieldIcon style={{ fontSize: 13, color: titleColor }} />}
                sx={{
                  bgcolor: isDark ? 'rgba(0,180,80,0.15)' : 'rgba(0,150,60,0.12)',
                  color: titleColor,
                  border: `1px solid ${btnBorder}`,
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  height: 24,
                  '& .MuiChip-icon': { ml: 0.5 }
                }}
              />
            </Box>
            <Typography
              variant="caption"
              sx={{ color: captionColor, opacity: 0.9, fontSize: { xs: '0.72rem', sm: '0.8rem' }, display: 'block', fontWeight: 600 }}
            >
              Sistema Integrado de Gestão Epidemiológica
            </Typography>
          </Box>
        </Box>

        <Box sx={{ flexGrow: 1 }} />

        {isMobile ? (
          <>
            <IconButton onClick={handleMenuOpen}
              sx={{ color: btnColor, bgcolor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,100,40,0.1)', '&:hover': { bgcolor: isDark ? 'rgba(255,255,255,0.2)' : 'rgba(0,100,40,0.2)' } }}>
              <MenuIcon />
            </IconButton>
            <Menu anchorEl={anchorEl} open={open} onClose={handleMenuClose}
              PaperProps={{ sx: { bgcolor: isDark ? 'rgba(0,30,15,0.98)' : '#f5fffb', border: `1px solid ${borderColor}`, backdropFilter: 'blur(20px)', minWidth: 220 } }}>
              <MenuItem component={Link} href="/" onClick={handleMenuClose}
                sx={{ fontSize: '0.95rem', gap: 1, '&:hover': { bgcolor: isDark ? 'rgba(0,180,80,0.15)' : 'rgba(0,150,60,0.1)' } }}>
                <ListItemIcon><LocationOn sx={{ color: titleColor }} /></ListItemIcon>
                <ListItemText>Mapa Epidemiológico</ListItemText>
              </MenuItem>
              <MenuItem component={Link} href="/admin" onClick={handleMenuClose}
                sx={{ fontSize: '0.95rem', gap: 1, '&:hover': { bgcolor: isDark ? 'rgba(0,180,80,0.15)' : 'rgba(0,150,60,0.1)' } }}>
                <ListItemIcon><SettingsIcon sx={{ color: titleColor }} /></ListItemIcon>
                <ListItemText>Administração</ListItemText>
              </MenuItem>
              <Divider sx={{ bgcolor: borderColor, my: 0.5 }} />
              <MenuItem onClick={logout}
                sx={{ color: '#d32f2f', fontSize: '0.95rem', gap: 1, '&:hover': { bgcolor: 'rgba(211,47,47,0.1)' } }}>
                <ListItemIcon><LogoutIcon sx={{ color: '#d32f2f' }} /></ListItemIcon>
                <ListItemText>Sair</ListItemText>
              </MenuItem>
            </Menu>
          </>
        ) : (
          <Stack direction="row" spacing={1.5} alignItems="center"
            divider={<Divider orientation="vertical" flexItem sx={{ bgcolor: borderColor, height: 28, my: 'auto' }} />}>
            <Button component={Link} href="/" startIcon={<LocationOn />}
              sx={{
                color: btnColor, bgcolor: btnBg, border: `1px solid ${btnBorder}`,
                borderRadius: 2, px: 2.5, py: 1.1, textTransform: 'none', fontSize: '0.95rem', fontWeight: 700,
                transition: 'all 0.3s',
                '&:hover': { bgcolor: isDark ? 'rgba(0,180,80,0.25)' : 'rgba(0,150,60,0.2)', transform: 'translateY(-1px)' },
              }}>
              Mapa
            </Button>
            <Button component={Link} href="/admin" startIcon={<SettingsIcon />}
              sx={{
                color: btnColor,
                bgcolor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)',
                border: `1px solid ${isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.12)'}`,
                borderRadius: 2, px: 2.5, py: 1.1, textTransform: 'none', fontSize: '0.95rem', fontWeight: 700,
                transition: 'all 0.3s',
                '&:hover': { bgcolor: isDark ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.09)', transform: 'translateY(-1px)' },
              }}>
              Administração
            </Button>
            <Button component={Link} href="/login" onClick={logout} startIcon={<LogoutIcon />}
              sx={{
                color: logoutColor, bgcolor: logoutBg, border: `1px solid ${logoutBorder}`,
                borderRadius: 2, px: 2.5, py: 1.1, textTransform: 'none', fontSize: '0.95rem', fontWeight: 700,
                transition: 'all 0.3s',
                '&:hover': { bgcolor: 'rgba(211,47,47,0.18)', transform: 'translateY(-1px)' },
              }}>
              Sair
            </Button>
          </Stack>
        )}
      </Toolbar>
    </AppBar>
  );
}