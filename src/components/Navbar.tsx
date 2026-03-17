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

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => setAnchorEl(event.currentTarget);
  const handleMenuClose = () => setAnchorEl(null);
  const logout = () => { signOut(auth); handleMenuClose(); };

  return (
    <AppBar
      position="fixed"
      sx={{
        background: 'linear-gradient(90deg, rgba(0,20,10,0.97) 0%, rgba(0,40,20,0.97) 50%, rgba(0,60,30,0.95) 100%)',
        boxShadow: '0 4px 20px rgba(0, 180, 80, 0.2)',
        borderBottom: '1px solid rgba(0, 200, 100, 0.15)',
        backdropFilter: 'blur(8px)',
      }}
    >
      <Toolbar sx={{ width: '99%', maxWidth: 'none', px: { xs: 2, sm: 4, md: 1 }, py: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexShrink: 0 }}>
          <IconButton
            component={Link} href="/"
            sx={{
              bgcolor: 'rgba(0, 180, 80, 0.15)',
              border: '1px solid rgba(0, 200, 100, 0.25)',
              borderRadius: 2, p: 1,
              '&:hover': { bgcolor: 'rgba(0, 180, 80, 0.25)' },
            }}
          >
            <BiotechIcon sx={{ color: '#6dffa0', fontSize: 28 }} />
          </IconButton>
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 'bold',
                  background: 'linear-gradient(90deg, #ffffff, #6dffa0)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  fontSize: { xs: '1.1rem', sm: '1.3rem' },
                  lineHeight: 1.2,
                }}
              >
                SIGES
              </Typography>
              <Chip
                label="Uíge"
                size="small"
                icon={<ShieldIcon style={{ fontSize: 11, color: '#6dffa0' }} />}
                sx={{
                  bgcolor: 'rgba(0,180,80,0.15)',
                  color: '#6dffa0',
                  border: '1px solid rgba(0,200,100,0.25)',
                  fontSize: '0.6rem',
                  height: 20,
                  '& .MuiChip-icon': { ml: 0.5 }
                }}
              />
            </Box>
            <Typography
              variant="caption"
              sx={{ color: '#a8ffc4', opacity: 0.85, fontSize: { xs: '0.6rem', sm: '0.68rem' }, display: 'block' }}
            >
              Sistema Integrado de Gestão Epidemiológica
            </Typography>
          </Box>
        </Box>

        <Box sx={{ flexGrow: 1 }} />

        {isMobile ? (
          <>
            <IconButton onClick={handleMenuOpen}
              sx={{ color: '#fff', bgcolor: 'rgba(255,255,255,0.1)', '&:hover': { bgcolor: 'rgba(255,255,255,0.2)' } }}>
              <MenuIcon />
            </IconButton>
            <Menu anchorEl={anchorEl} open={open} onClose={handleMenuClose}
              PaperProps={{ sx: { bgcolor: 'rgba(0,30,15,0.98)', border: '1px solid rgba(0,200,100,0.15)', backdropFilter: 'blur(20px)', minWidth: 200 } }}>
              <MenuItem component={Link} href="/" onClick={handleMenuClose} sx={{ '&:hover': { bgcolor: 'rgba(0,180,80,0.15)' } }}>
                <ListItemIcon><LocationOn sx={{ color: '#6dffa0' }} /></ListItemIcon>
                <ListItemText>Mapa Epidemiológico</ListItemText>
              </MenuItem>
              <MenuItem component={Link} href="/admin" onClick={handleMenuClose} sx={{ '&:hover': { bgcolor: 'rgba(0,180,80,0.15)' } }}>
                <ListItemIcon><SettingsIcon sx={{ color: '#6dffa0' }} /></ListItemIcon>
                <ListItemText>Administração</ListItemText>
              </MenuItem>
              <Divider sx={{ bgcolor: 'rgba(0,200,100,0.15)', my: 0.5 }} />
              <MenuItem onClick={logout} sx={{ color: '#ff8a80', '&:hover': { bgcolor: 'rgba(239,83,80,0.2)' } }}>
                <ListItemIcon><LogoutIcon sx={{ color: '#ff8a80' }} /></ListItemIcon>
                <ListItemText>Sair</ListItemText>
              </MenuItem>
            </Menu>
          </>
        ) : (
          <Stack direction="row" spacing={1.5} alignItems="center"
            divider={<Divider orientation="vertical" flexItem sx={{ bgcolor: 'rgba(0,200,100,0.2)', height: 24, my: 'auto' }} />}>
            <Button component={Link} href="/" startIcon={<LocationOn />}
              sx={{
                color: '#fff', bgcolor: 'rgba(0,180,80,0.15)', border: '1px solid rgba(0,180,80,0.3)',
                borderRadius: 2, px: 2.5, py: 1, textTransform: 'none', fontSize: '0.875rem', fontWeight: 500,
                transition: 'all 0.3s', '&:hover': { bgcolor: 'rgba(0,180,80,0.25)', transform: 'translateY(-1px)', boxShadow: '0 4px 8px rgba(0,180,80,0.2)' },
              }}>
              Mapa
            </Button>
            <Button component={Link} href="/admin" startIcon={<SettingsIcon />}
              sx={{
                color: '#fff', bgcolor: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)',
                borderRadius: 2, px: 2.5, py: 1, textTransform: 'none', fontSize: '0.875rem', fontWeight: 500,
                transition: 'all 0.3s', '&:hover': { bgcolor: 'rgba(255,255,255,0.14)', transform: 'translateY(-1px)' },
              }}>
              Administração
            </Button>
            <Button component={Link} href="/login" onClick={logout} startIcon={<LogoutIcon />}
              sx={{
                color: '#fff', bgcolor: 'rgba(239,83,80,0.15)', border: '1px solid rgba(239,83,80,0.3)',
                borderRadius: 2, px: 2.5, py: 1, textTransform: 'none', fontSize: '0.875rem', fontWeight: 500,
                transition: 'all 0.3s', '&:hover': { bgcolor: 'rgba(239,83,80,0.25)', transform: 'translateY(-1px)' },
              }}>
              Sair
            </Button>
          </Stack>
        )}
      </Toolbar>
    </AppBar>
  );
}
