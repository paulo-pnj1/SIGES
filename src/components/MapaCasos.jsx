import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Box, Card, Chip, Avatar, List, ListItem, ListItemButton,
  ListItemAvatar, Paper, Grid, IconButton, Drawer, AppBar, Toolbar,
  Badge, Tooltip, Collapse, Alert, LinearProgress, CircularProgress,
  Divider, Button, Dialog, DialogTitle, DialogContent, DialogActions,
  Snackbar, TextField, FormControl,
  InputLabel, Select, MenuItem, Typography, useMediaQuery, SwipeableDrawer,
  Menu, InputAdornment, BottomNavigation, BottomNavigationAction, Switch, Skeleton,
} from '@mui/material';
import {
  Search as SearchIcon, FilterList as FilterIcon, Analytics as AnalyticsIcon,
  Close as CloseIcon, LocationOn as LocationIcon, Warning as WarningIcon,
  CheckCircle as CheckCircleIcon, Schedule as ScheduleIcon, Phone as PhoneIcon,
  Timeline as TimelineIcon, Visibility as VisibilityIcon, VisibilityOff as VisibilityOffIcon,
  Map as MapIcon, People as PeopleIcon,
  LocationCity as LocationCityIcon, Refresh as RefreshIcon, DateRange as DateRangeIcon,
  ZoomIn as ZoomInIcon, ZoomOut as ZoomOutIcon, MyLocation as MyLocationIcon,
  GetApp as GetAppIcon, SmartToy as SmartToyIcon,
  MoreVert as MoreVertIcon, ClearAll as ClearAllIcon, Layers as LayersIcon,
  Print as PrintIcon, Share as ShareIcon, NotificationsActive as AlertIcon,
  List as ListNavIcon, Dashboard as DashboardIcon,
  PersonAdd as PersonAddIcon, Edit as EditIcon, Delete as DeleteIcon,
  Work as WorkIcon, PersonOff as PersonOffIcon, Cancel as CancelIcon,
  Biotech as BiotechIcon, Science as ScienceIcon,
  Public as PublicIcon,
} from '@mui/icons-material';
import Brightness4Icon from '@mui/icons-material/Brightness4';
import Brightness7Icon from '@mui/icons-material/Brightness7';
import { createTheme, ThemeProvider, useTheme } from '@mui/material/styles';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { format, isAfter, isBefore } from 'date-fns';
import { initializeApp, getApps } from 'firebase/app';
import { getDatabase, ref, onValue, off, update, push, remove } from 'firebase/database';
import axios from 'axios';
import { GoogleMap, LoadScript, Marker, InfoWindow, HeatmapLayer } from '@react-google-maps/api';
import { pdf, Document, Page, Text, View, StyleSheet as PDFStyles } from '@react-pdf/renderer';

// ─── Firebase ─────────────────────────────────────────────────────────────────
const firebaseConfig = {
  apiKey: "AIzaSyBtnU84zOmm9mjwJNf7Sa7g4exGjUI_kj0",
  authDomain: "vigicolera.firebaseapp.com",
  databaseURL: "https://vigicolera-default-rtdb.firebaseio.com",
  projectId: "vigicolera",
  storageBucket: "vigicolera.firebasestorage.app",
  messagingSenderId: "443742285213",
  appId: "1:443742285213:web:ce5c8ef141c46ed2ccd374",
};
const firebaseApp = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
const database = getDatabase(firebaseApp);
const MAPS_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || 'AIzaSyDEyAiggQthZ3AibDKDY9UNBoypYYamKBo';
const MAPS_LIBS = ['visualization'];

// ─── Catálogo de Doenças Epidemiológicas ──────────────────────────────────────
export const DOENCAS = {
  colera:         { label: 'Cólera',              cor: '#1976d2', icone: '💧', db: 'casos-colera',        categoria: 'bacteriana' },
  malaria:        { label: 'Malária',             cor: '#e65100', icone: '🦟', db: 'casos-malaria',       categoria: 'parasitaria' },
  febre_tifoide:  { label: 'Febre Tifóide',       cor: '#7b1fa2', icone: '🌡️', db: 'casos-febre-tifoide', categoria: 'bacteriana' },
  dengue:         { label: 'Dengue',              cor: '#c62828', icone: '🦠', db: 'casos-dengue',        categoria: 'viral' },
  sarampo:        { label: 'Sarampo',             cor: '#f57f17', icone: '🔴', db: 'casos-sarampo',       categoria: 'viral' },
  meningite:      { label: 'Meningite',           cor: '#880e4f', icone: '🧠', db: 'casos-meningite',     categoria: 'bacteriana' },
  tuberculose:    { label: 'Tuberculose',         cor: '#4e342e', icone: '🫁', db: 'casos-tuberculose',   categoria: 'bacteriana' },
  diarreia:       { label: 'Diarreia Aguda',      cor: '#00695c', icone: '💊', db: 'casos-diarreia',      categoria: 'multifactorial' },
  hepatite_a:     { label: 'Hepatite A',          cor: '#f9a825', icone: '🔶', db: 'casos-hepatite-a',    categoria: 'viral' },
  poliomielite:   { label: 'Poliomielite',        cor: '#1a237e', icone: '⚕️', db: 'casos-poliomielite',  categoria: 'viral' },
  febre_amarela:  { label: 'Febre Amarela',       cor: '#f57f17', icone: '🟡', db: 'casos-febre-amarela', categoria: 'viral' },
  mpox:           { label: 'Mpox',                cor: '#6a1b9a', icone: '🔵', db: 'casos-mpox',          categoria: 'viral' },
  leishmaniose:   { label: 'Leishmaniose',        cor: '#558b2f', icone: '🐛', db: 'casos-leishmaniose',  categoria: 'parasitaria' },
  raiva:          { label: 'Raiva',               cor: '#ffffff', icone: '🐾', db: 'casos-raiva',         categoria: 'viral' },
  outras:         { label: 'Outras Doenças',      cor: '#546e7a', icone: '🔍', db: 'casos-outros',        categoria: 'outras' },
};

const CATEGORIAS = {
  todas:          { label: 'Todas',            cor: '#1a73e8' },
  bacteriana:     { label: 'Bacterianas',      cor: '#1976d2' },
  viral:          { label: 'Virais',           cor: '#c62828' },
  parasitaria:    { label: 'Parasitárias',     cor: '#e65100' },
  multifactorial: { label: 'Multifactoriais',  cor: '#00695c' },
  outras:         { label: 'Outras',           cor: '#546e7a' },
};

// ─── Google Maps Style ────────────────────────────────────────────────────────
const GM_LIGHT = [
  { elementType: 'geometry', stylers: [{ color: '#f5f5f5' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#616161' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#f5f5f5' }] },
  { featureType: 'poi', elementType: 'geometry', stylers: [{ color: '#eeeeee' }] },
  { featureType: 'poi.park', elementType: 'geometry', stylers: [{ color: '#e5f5e0' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#ffffff' }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#ffd54f' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#aee0f4' }] },
  { featureType: 'landscape.natural', elementType: 'geometry', stylers: [{ color: '#e8f5e9' }] },
  { featureType: 'administrative', elementType: 'geometry.stroke', stylers: [{ color: '#bdbdbd' }] },
];

// ─── Fábrica de Tema SIGES ────────────────────────────────────────────────────
const buildSigesTheme = (isDark) => createTheme({
  palette: {
    mode: isDark ? 'dark' : 'light',
    primary:    { main: '#0D1B5E' },
    secondary:  { main: '#162480' },
    background: isDark
      ? { default: '#0f1117', paper: '#181c27' }
      : { default: '#FDFAF7', paper: '#FDFAF7' },
    error:   { main: '#d32f2f' },
    warning: { main: '#f57c00' },
    success: { main: '#1b5e20' },
    info:    { main: '#1565c0' },
   text: isDark
  ? { primary: '#ffffff', secondary: '#e0e0e0', disabled: 'rgba(255,255,255,0.38)' }
  : { primary: '#0a0f2e', secondary: '#1a2a6e', disabled: 'rgba(0,0,0,0.38)' },
  },
  typography: {
    fontSize: 15, htmlFontSize: 15,
    body1:   { fontSize: '1rem',    lineHeight: 1.6 },
    body2:   { fontSize: '0.95rem', lineHeight: 1.6 },
    caption: { fontSize: '0.82rem', lineHeight: 1.5 },
    button:  { fontSize: '0.95rem', fontWeight: 700, letterSpacing: 0.5 },
    subtitle1: { fontSize: '1.05rem', fontWeight: 600 },
    subtitle2: { fontSize: '0.98rem', fontWeight: 600 },
    h6: { fontSize: '1.15rem', fontWeight: 700 },
    h5: { fontSize: '1.3rem',  fontWeight: 700 },
    h4: { fontSize: '1.5rem',  fontWeight: 800 },
  },
  components: {
    MuiCard: { styleOverrides: { root: {
      backgroundImage: 'none',
      border: isDark ? '1px solid rgba(100,120,220,0.14)' : '1px solid rgba(13,27,94,0.15)',
      borderRadius: 14,
      boxShadow: isDark ? '0 1px 8px rgba(0,0,0,0.5)' : '0 1px 6px rgba(13,27,94,0.08)'
    }}},
MuiAppBar: { styleOverrides: { root: {
  backdropFilter: 'blur(20px)',
  backgroundColor: isDark ? 'rgba(15,17,23,0.97)' : 'rgba(253,250,247,0.98)',
  borderBottom: isDark ? '1px solid rgba(100,120,220,0.18)' : '1px solid rgba(13,27,94,0.2)',
  color: isDark ? '#ffffff' : '#0a0f2e'
}}},
    MuiBottomNavigation: { styleOverrides: { root: {
      backgroundColor: isDark ? 'rgba(15,17,23,0.97)' : 'rgba(253,250,247,0.98)',
      borderTop: isDark ? '1px solid rgba(100,120,220,0.18)' : '1px solid rgba(13,27,94,0.15)',
      backdropFilter: 'blur(20px)',
      paddingBottom: 'env(safe-area-inset-bottom, 0px)',
      height: 'calc(64px + env(safe-area-inset-bottom, 0px))',
      minHeight: 'calc(64px + env(safe-area-inset-bottom, 0px))',
      boxSizing: 'content-box'
    }}},
  MuiBottomNavigationAction: { styleOverrides: { root: {
  color: isDark ? 'rgba(255,255,255,0.5)' : 'rgba(74,10,30,0.5)',
  '&.Mui-selected': { color: isDark ? '#ffffff' : '#162480' },
  minWidth: 0, padding: '6px 4px',
  '& .MuiBottomNavigationAction-label': { fontSize: '0.78rem', fontWeight: 600 }
}}},
    MuiTypography: { defaultProps: { component: 'div' } },
    MuiChip: { styleOverrides: { root: { fontWeight: 600 }, labelSmall: { fontSize: '0.75rem' } } },
    MuiButton: { styleOverrides: { root: { borderRadius: 10, textTransform: 'none', fontWeight: 700, fontSize: '0.95rem' }, sizeSmall: { fontSize: '0.82rem' } } },
    MuiOutlinedInput: { styleOverrides: { input: { fontSize: '0.95rem' } } },
    MuiInputLabel: { styleOverrides: { root: { fontSize: '0.9rem' } } },
    MuiMenuItem: { styleOverrides: { root: { fontSize: '0.92rem' } } },
    MuiListItemButton: { styleOverrides: { root: { borderRadius: 10 } } },
  },
});
// ─── PDF ──────────────────────────────────────────────────────────────────────
const PS = PDFStyles.create({
  page: { padding: 28, fontSize: 10, fontFamily: 'Helvetica' },
  title: { fontSize: 20, marginBottom: 4, textAlign: 'center', fontWeight: 'bold' },
  sub:  { fontSize: 10, marginBottom: 4, textAlign: 'center', color: '#666' },
  sub2: { fontSize: 9, marginBottom: 16, textAlign: 'center', color: '#888' },
  h2:   { fontSize: 13, margin: '14px 0 8px', fontWeight: 'bold', color: '#0D1B5E' },
  row:  { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 6 },
  box:  { width: '22%', padding: 8, border: '1px solid #ddd', borderRadius: 4, alignItems: 'center', marginBottom: 6, marginRight: '2%' },
  num:  { fontSize: 18, fontWeight: 'bold', marginBottom: 3 },
  tbl:  { borderStyle: 'solid', borderWidth: 1, borderColor: '#ccc', marginTop: 8 },
  th:   { flex: 1, padding: 6, backgroundColor: '#0D1B5E', color: 'white', fontWeight: 'bold', fontSize: 8, borderRight: '1px solid #aaa' },
  td:   { flex: 1, padding: 4, fontSize: 7, borderRight: '1px solid #ccc', borderTop: '1px solid #ccc' },
  thW:  { flex: 2, padding: 6, backgroundColor: '#0D1B5E', color: 'white', fontWeight: 'bold', fontSize: 8 },
  tdW:  { flex: 2, padding: 4, fontSize: 7, borderTop: '1px solid #ccc' },
  ai:   { padding: 10, border: '1px solid #00bcd4', borderRadius: 5, backgroundColor: '#f0feff', marginBottom: 10 },
  ait:  { fontSize: 9, lineHeight: 1.6, color: '#333' },
});

const RelatorioPDF = ({ casos, stats, ia }) => (
  <Document>
    <Page size="A4" orientation="landscape" style={PS.page}>
      <Text style={PS.title}>SIGES — Relatório Epidemiológico</Text>
      <Text style={PS.sub}>Sistema Integrado de Gestão Epidemiológica — Província do Uíge</Text>
      <Text style={PS.sub2}>Gerado: {new Date().toLocaleString('pt-AO')}</Text>
      <Text style={PS.h2}>Resumo Estatístico</Text>
      <View style={PS.row}>
        {[
          ['Total Casos', stats.total, '#0D1B5E'], ['Confirmados', stats.confirmados, '#ea4335'],
          ['Suspeitos', stats.suspeitos, '#fbbc05'], ['Pendentes', stats.pendentes, '#1a73e8'],
          ['Descartados', stats.descartados, '#34a853'], ['Bairros', stats.bairros, '#0D1B5E'],
          ['Críticos', stats.criticos, '#ffffff'], ['Doenças', stats.doencasActivas, '#7b1fa2'],
        ].map(([l, v, c]) => (
          <View key={l} style={PS.box}><Text style={[PS.num, { color: c }]}>{v}</Text><Text>{l}</Text></View>
        ))}
      </View>
      {ia && <><Text style={PS.h2}>Análise IA</Text><View style={PS.ai}><Text style={PS.ait}>{ia}</Text></View></>}
      <Text style={PS.h2}>Casos Registados ({casos.length})</Text>
      <View style={PS.tbl}>
        <View style={{ flexDirection: 'row' }}>
          {['ID', 'Doença', 'Agente', 'Bairro', 'Status', 'Gravidade', 'Data/Hora', 'Lat', 'Lng'].map(h =>
            <Text key={h} style={PS.th}>{h}</Text>
          )}
          <Text style={PS.thW}>Notas</Text>
        </View>
        {casos.slice(0, 200).map(c => (
          <View key={c.id} style={{ flexDirection: 'row' }}>
            <Text style={PS.td}>{c.id}</Text>
            <Text style={PS.td}>{DOENCAS[c.doenca]?.label || c.doenca || '—'}</Text>
            <Text style={PS.td}>{c.agente}</Text>
            <Text style={PS.td}>{c.bairro || '—'}</Text>
            <Text style={PS.td}>{c.status}</Text>
            <Text style={PS.td}>{c.gravidade}</Text>
            <Text style={PS.td}>{c.dataHora}</Text>
            <Text style={PS.td}>{c.coordenadas.lat.toFixed(5)}</Text>
            <Text style={PS.td}>{c.coordenadas.lng.toFixed(5)}</Text>
            <Text style={PS.tdW}>{c.notas || '—'}</Text>
          </View>
        ))}
      </View>
    </Page>
  </Document>
);

// ─── Utilitários ──────────────────────────────────────────────────────────────
const SC = { confirmado: '#ea4335', suspeito: '#fbbc05', 'pendente-analise': '#4285f4', descartado: '#34a853' };
const GC = { critico: '#ffffff', severa: '#e65100', moderada: '#f9a825', leve: '#2e7d32' };
const SP = { confirmado: '!', suspeito: '?', 'pendente-analise': '·', descartado: '✓' };
const sc = s => SC[s] || '#9e9e9e';
const gc = g => GC[g] || '#616161';
const dc = d => DOENCAS[d]?.cor || '#546e7a';

const AG_PURPLE        = '#7c3aed';
const AG_PURPLE_LIGHT  = 'rgba(124,58,237,0.12)';
const AG_PURPLE_BORDER = 'rgba(124,58,237,0.28)';

const agAvatarColor = (nome = '') => {
  const colors = ['#ea4335', '#fbbc05', '#34a853', '#1a73e8', '#7c3aed', '#00bcd4', '#e91e63', '#0D1B5E'];
  let h = 0;
  for (let i = 0; i < nome.length; i++) h = nome.charCodeAt(i) + ((h << 5) - h);
  return colors[Math.abs(h) % colors.length];
};
const agInitials = (nome = '') =>
  nome.trim().split(' ').slice(0, 2).map(p => p[0]?.toUpperCase() || '').join('');

const buildPin = (color, label, size = 36) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size * 1.4}" viewBox="0 0 36 50"><defs><filter id="f"><feDropShadow dx="0" dy="2" stdDeviation="2" flood-color="rgba(0,0,0,.35)"/></filter></defs><path d="M18 0C8.06 0 0 8.06 0 18c0 13.5 18 32 18 32S36 31.5 36 18C36 8.06 27.94 0 18 0z" fill="${color}" stroke="white" stroke-width="1.5" filter="url(#f)"/><circle cx="18" cy="18" r="10" fill="white" opacity=".9"/><text x="18" y="23" text-anchor="middle" font-size="11" font-weight="bold" font-family="Arial" fill="${color}">${label || ''}</text></svg>`;
  return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
};
const buildCluster = (color, count, size = 46) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><defs><filter id="s"><feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="rgba(0,0,0,.3)"/></filter></defs><circle cx="${size/2}" cy="${size/2}" r="${size/2-2}" fill="${color}" opacity=".18" filter="url(#s)"/><circle cx="${size/2}" cy="${size/2}" r="${size/2-7}" fill="${color}"/><circle cx="${size/2}" cy="${size/2}" r="${size/2-11}" fill="white" opacity=".22"/><text x="${size/2}" y="${size/2+5}" text-anchor="middle" font-size="${count>99?9:12}" font-weight="bold" font-family="Arial" fill="white">${count>99?'99+':count}</text></svg>`;
  return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
};

const fdt = str => { try { const [d, t] = str.split(', '); return { date: d, time: t }; } catch { return { date: '—', time: '—' }; } };
const groupByBairro = casos => casos.reduce((acc, c) => {
  const b = c.bairro || 'Desconhecido';
  if (!acc[b]) acc[b] = { casos: [], confirmados: 0, suspeitos: 0, pendentes: 0, descartados: 0, coordenadas: c.coordenadas };
  acc[b].casos.push(c);
  if (c.status === 'confirmado') acc[b].confirmados++;
  else if (c.status === 'suspeito') acc[b].suspeitos++;
  else if (c.status === 'pendente-analise') acc[b].pendentes++;
  else acc[b].descartados++;
  return acc;
}, {});

const gerarIA = (stats, grupos, casos) => {
  const { total, confirmados, bairros, doencasActivas } = stats;
  const taxa = total > 0 ? ((confirmados / total) * 100).toFixed(1) : 0;
  const risco = confirmados > total * 0.4 ? 'ALTO' : confirmados > total * 0.2 ? 'MODERADO' : 'CONTROLADO';
  const focos = Object.entries(grupos).filter(([, g]) => g.confirmados > 0 || g.casos.length > 3).sort(([, a], [, b]) => b.confirmados - a.confirmados).slice(0, 5).map(([b, g]) => `  • ${b}: ${g.casos.length} casos (${g.confirmados} conf.)`).join('\n');
  const doencasTop = Object.entries(casos.reduce((acc, c) => { acc[c.doenca] = (acc[c.doenca] || 0) + 1; return acc; }, {})).sort(([, a], [, b]) => b - a).slice(0, 5).map(([d, n]) => `  • ${DOENCAS[d]?.label || d}: ${n} casos`).join('\n');
  const recs = { ALTO: '  1. Activar Comité de Emergência Epidemiológica\n  2. Notificar MINSA e OMS imediatamente\n  3. Mobilizar equipas de resposta rápida\n  4. Reforçar capacidade laboratorial\n  5. Iniciar campanhas de vacinação urgentes', MODERADO: '  1. Intensificar vigilância epidemiológica activa\n  2. Reforçar brigadas de saúde comunitária\n  3. Campanhas de IEC\n  4. Garantir stock de medicamentos e vacinas\n  5. Monitorar diariamente os indicadores', CONTROLADO: '  1. Manter vigilância epidemiológica de rotina\n  2. Continuar campanhas preventivas multi-doença\n  3. Avaliar áreas de risco potencial\n  4. Fortalecer capacidade diagnóstica local\n  5. Sensibilização comunitária contínua' }[risco];
  return `NÍVEL DE RISCO GERAL: ${risco}\n━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n ESTATÍSTICAS GERAIS — PROVÍNCIA DO UÍGE\n  • Total de casos: ${total}\n  • Confirmados: ${confirmados} (${taxa}%)\n  • Bairros afectados: ${bairros}\n  • Doenças activas: ${doencasActivas}\n  • Média por bairro: ${total > 0 ? (total / Math.max(bairros, 1)).toFixed(1) : 0} casos\n\n DOENÇAS MAIS PREVALENTES\n${doencasTop || '  Sem dados disponíveis'}\n\n FOCOS CRÍTICOS\n${focos || '  Sem focos críticos identificados'}\n\n ANÁLISE DE TENDÊNCIA\n  ${casos.length > 50 ? 'Situação de surto activo — múltiplas doenças em circulação simultânea.' : casos.length > 20 ? 'Situação epidémica em monitoramento — vigilância intensificada necessária.' : 'Situação sob controlo — casos esporádicos.'}\n\n RECOMENDAÇÕES PRIORITÁRIAS\n${recs}\n\n Actualizado: ${new Date().toLocaleString('pt-AO')}`;
};

// ─── Mapa Memoizado ───────────────────────────────────────────────────────────
const MemoizedMap = React.memo(({ center, zoom, mapType, viewMode, showHeatmap, grupos, casos, infoId, onCase, onGroup, onClose }) => {
  const [hoveredId, setHoveredId] = useState(null);
  const [hoverTimeout, setHoverTimeout] = useState(null);

  const pinFor = useCallback(caso => {
    const color = dc(caso.doenca) || sc(caso.status);
    return { url: buildPin(color, SP[caso.status] || '?', 36), scaledSize: window.google?.maps ? new window.google.maps.Size(36, 50) : undefined, anchor: window.google?.maps ? new window.google.maps.Point(18, 50) : undefined };
  }, []);

  const clusterFor = useCallback(g => {
    const color = g.confirmados > 0 ? '#ea4335' : g.suspeitos > 0 ? '#fbbc05' : '#0D1B5E';
    const sz = Math.min(46 + g.casos.length * 2, 72);
    return { url: buildCluster(color, g.casos.length, sz), scaledSize: window.google?.maps ? new window.google.maps.Size(sz, sz) : undefined, anchor: window.google?.maps ? new window.google.maps.Point(sz / 2, sz / 2) : undefined };
  }, []);

  const heatData = useMemo(() =>
    window.google?.maps ? casos.filter(c => c.status === 'confirmado').map(c => new window.google.maps.LatLng(c.coordenadas.lat, c.coordenadas.lng)) : []
  , [casos]);

  const handleMouseOver = useCallback((id) => {
    if (hoverTimeout) clearTimeout(hoverTimeout);
    const t = setTimeout(() => setHoveredId(id), 300);
    setHoverTimeout(t);
  }, [hoverTimeout]);

  const handleMouseOut = useCallback(() => {
    if (hoverTimeout) { clearTimeout(hoverTimeout); setHoverTimeout(null); }
    setHoveredId(null);
  }, [hoverTimeout]);

  useEffect(() => () => { if (hoverTimeout) clearTimeout(hoverTimeout); }, [hoverTimeout]);

  return (
    <GoogleMap mapContainerStyle={{ width: '100%', height: '100%' }} center={center} zoom={zoom} mapTypeId={mapType}
      options={{ styles: mapType === 'roadmap' ? GM_LIGHT : [], disableDefaultUI: true, clickableIcons: true, gestureHandling: 'greedy' }}>
      {showHeatmap && heatData.length > 0 && <HeatmapLayer data={heatData} options={{ radius: 30, opacity: .7 }} />}
      {viewMode === 'agrupado'
        ? Object.entries(grupos).map(([b, g]) => (
          <Marker key={`g-${b}`} position={g.coordenadas} icon={clusterFor(g)} onClick={() => onGroup(b, g)}
            onMouseOver={() => handleMouseOver(`g-${b}`)} onMouseOut={handleMouseOut}>
            {(hoveredId === `g-${b}` || infoId === `g-${b}`) && (
              <InfoWindow onCloseClick={onClose} position={g.coordenadas} options={window.google?.maps ? { pixelOffset: new window.google.maps.Size(0, -30) } : undefined}>
                <Box sx={{ p: 1, maxWidth: 200, color: '#212121' }}>
                  <Typography variant="subtitle2" sx={{ color: '#0D1B5E', fontWeight: 700, mb: .5 }}>📍 {b}</Typography>
                  <Box sx={{ display: 'flex', gap: .4, flexWrap: 'wrap', mb: .5 }}>
                    <Chip label={`${g.casos.length} total`} size="small" sx={{ bgcolor: '#FDFAF7', color: '#0D1B5E', fontSize: '0.62rem' }} />
                    {g.confirmados > 0 && <Chip label={`${g.confirmados}C`} size="small" sx={{ bgcolor: '#fce8e6', color: '#ea4335', fontSize: '0.62rem' }} />}
                    {g.suspeitos > 0 && <Chip label={`${g.suspeitos}S`} size="small" sx={{ bgcolor: '#fef7e0', color: '#f9ab00', fontSize: '0.62rem' }} />}
                  </Box>
                  <Typography sx={{ fontSize: '0.65rem', color: '#5f6368' }}>Clique para detalhes</Typography>
                </Box>
              </InfoWindow>
            )}
          </Marker>
        ))
        : casos.map(caso => (
          <Marker key={`c-${caso.id}`} position={caso.coordenadas} icon={pinFor(caso)}
            onClick={() => onCase(caso)} onMouseOver={() => handleMouseOver(caso.id)} onMouseOut={handleMouseOut}
            animation={window.google?.maps?.Animation?.DROP}>
            {(hoveredId === caso.id || infoId === caso.id) && (
              <InfoWindow onCloseClick={onClose} position={caso.coordenadas} options={window.google?.maps ? { pixelOffset: new window.google.maps.Size(0, -30) } : undefined}>
                <Box sx={{ p: 1, maxWidth: 220, color: '#212121' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: .5, mb: .4 }}>
                    <Typography sx={{ fontSize: '1rem' }}>{DOENCAS[caso.doenca]?.icone || '🔍'}</Typography>
                    <Typography variant="subtitle2" sx={{ color: '#0D1B5E', fontWeight: 700 }}>{DOENCAS[caso.doenca]?.label || 'Doença Desconhecida'}</Typography>
                  </Box>
                  <Typography sx={{ fontSize: '0.72rem', color: '#3c4043', fontWeight: 600 }}>{caso.bairro || 'Sem bairro'}</Typography>
                  <Box sx={{ display: 'flex', gap: .3, mb: .5, flexWrap: 'wrap', mt: .4 }}>
                    <Chip label={caso.status} size="small" sx={{ bgcolor: sc(caso.status), color: 'white', fontSize: '0.6rem', textTransform: 'capitalize' }} />
                    <Chip label={caso.gravidade} size="small" sx={{ bgcolor: gc(caso.gravidade), color: 'white', fontSize: '0.6rem', textTransform: 'capitalize' }} />
                  </Box>
                  <Typography sx={{ fontSize: '0.7rem', color: '#5f6368' }}><strong>👤</strong> {caso.agente}</Typography>
                  <Typography sx={{ fontSize: '0.65rem', color: '#0D1B5E', mt: .4, textAlign: 'center' }}>Clique para mais</Typography>
                </Box>
              </InfoWindow>
            )}
          </Marker>
        ))
      }
    </GoogleMap>
  );
});
MemoizedMap.displayName = 'MemoizedMap';

// ─── AGENTE_FORM_EMPTY fora do componente (FIX: evita deps instáveis) ─────────
const AGENTE_FORM_EMPTY = { nome: '', bairro: '', provincia: 'Uíge', telefone: '', cargo: '', ativo: true };


// ─── DoencaSelector ───────────────────────────────────────────────────────────
function DoencaSelector({ doencaActiva, setDoencaActiva, contagens }) {
  const theme = useTheme();
  const textColor = theme.palette.text.primary;
  const textSecondary = theme.palette.text.secondary;
  const [catActiva, setCatActiva] = useState('todas');
  const doencasFiltradas = useMemo(() =>
    catActiva === 'todas' ? Object.entries(DOENCAS) : Object.entries(DOENCAS).filter(([, d]) => d.categoria === catActiva)
  , [catActiva]);

  return (
    <Box sx={{ p: 2, borderBottom: '1px solid rgba(13,27,94,0.1)' }}>
      <Typography variant="caption" sx={{ textTransform: 'uppercase', letterSpacing: 1, color: textColor, fontSize: '0.68rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: .6, mb: 1.2 }}>
        <BiotechIcon sx={{ fontSize: 14 }} /> Doenças Monitorizadas
      </Typography>
      <Box sx={{ display: 'flex', gap: .4, flexWrap: 'wrap', mb: 1.2 }}>
        {Object.entries(CATEGORIAS).map(([key, { label, cor }]) => (
          <Chip key={key} label={label} size="small" onClick={() => setCatActiva(key)}
            sx={{ height: 20, fontSize: '0.59rem', cursor: 'pointer', bgcolor: catActiva === key ? cor : 'rgba(0,0,0,0.06)', color: catActiva === key ? 'white' : textSecondary, border: catActiva === key ? 'none' : `1px solid rgba(255,255,255,0.25)`, fontWeight: catActiva === key ? 700 : 400, '&:hover': { bgcolor: `${cor}44` } }} />
        ))}
      </Box>
      <Box sx={{ display: 'flex', gap: .5, flexWrap: 'wrap' }}>
        <Chip label={`Todas (${Object.values(contagens).reduce((a, b) => a + b, 0)})`} size="small" onClick={() => setDoencaActiva('todas')}
          sx={{ height: 22, fontSize: '0.63rem', cursor: 'pointer',
            bgcolor: doencaActiva === 'todas' ? '#0D1B5E' : 'rgba(255,255,255,0.12)',
            color: 'white',
            border: doencaActiva === 'todas' ? 'none' : '1px solid rgba(255,255,255,0.35)',
            fontWeight: 700,
            '&:hover': { bgcolor: doencaActiva === 'todas' ? '#162480' : 'rgba(255,255,255,0.2)' },
            transition: 'all .15s',
          }} />
        {doencasFiltradas.map(([key, { label, cor, icone }]) => {
          const count = contagens[key] || 0;
          const isActive = doencaActiva === key;
          return (
            <Chip key={key} label={`${icone} ${label} (${count})`} size="small" onClick={() => setDoencaActiva(key)}
              sx={{
                height: 22, fontSize: '0.62rem', cursor: 'pointer',
                bgcolor: isActive ? cor : 'rgba(255,255,255,0.12)',
                color: isActive ? 'white' : textColor,
                border: isActive ? 'none' : '1px solid rgba(255,255,255,0.25)',
                fontWeight: 700,
                opacity: count === 0 ? 0.35 : 1,
                transition: 'all .15s',
                '&:hover': {
                  bgcolor: isActive ? cor : 'rgba(255,255,255,0.2)',
                  transform: 'translateY(-1px)',
                  boxShadow: isActive ? `0 2px 8px ${cor}66` : '0 2px 6px rgba(0,0,0,0.3)',
                },
              }} />
          );
        })}
      </Box>
    </Box>
  );
}


// ─── AgenteFormDialog (FIX: key reset em vez de setState em useEffect) ────────
function AgenteFormDialog({ open, onClose, onSave, initial = null, saving = false }) {
  // Usar key para forçar remontagem quando abre, eliminando o setState em useEffect
  return open
    ? <AgenteFormDialogInner key={initial?.id ?? 'new'} open={open} onClose={onClose} onSave={onSave} initial={initial} saving={saving} />
    : null;
}

function AgenteFormDialogInner({ open, onClose, onSave, initial = null, saving = false }) {
  const isEdit = Boolean(initial);
  const [form, setForm] = useState(initial ? { ...AGENTE_FORM_EMPTY, ...initial } : AGENTE_FORM_EMPTY);
  const [errs, setErrs] = useState({});

  const handleNome      = useCallback(e => { const v = e.target.value; setForm(p => ({ ...p, nome: v }));      setErrs(p => { const n = { ...p }; delete n.nome; return n; }); }, []);
  const handleBairro    = useCallback(e => { const v = e.target.value; setForm(p => ({ ...p, bairro: v }));    setErrs(p => { const n = { ...p }; delete n.bairro; return n; }); }, []);
  const handleProvincia = useCallback(e => { const v = e.target.value; setForm(p => ({ ...p, provincia: v })); }, []);
  const handleTelefone  = useCallback(e => { const v = e.target.value; setForm(p => ({ ...p, telefone: v })); }, []);
  const handleCargo     = useCallback(e => { const v = e.target.value; setForm(p => ({ ...p, cargo: v }));    }, []);
  const handleAtivo     = useCallback(e => { setForm(p => ({ ...p, ativo: e.target.checked })); }, []);

  // FIX: validate inline dentro de handleSave — sem deps em falta no useCallback
  const handleSave = useCallback(() => {
    const e = {};
    if (!form.nome.trim()) e.nome = 'Obrigatório';
    else if (form.nome.trim().length < 3) e.nome = 'Mínimo 3 caracteres';
    if (!form.bairro.trim()) e.bairro = 'Obrigatório';
    if (Object.keys(e).length) { setErrs(e); return; }
    onSave({ nome: form.nome.trim(), bairro: form.bairro.trim(), provincia: form.provincia.trim(), telefone: form.telefone.trim(), cargo: form.cargo.trim(), ativo: form.ativo, actualizadoEm: new Date().toISOString() });
  }, [form, onSave]);

  const SX = { mb: 1.5, '& .MuiOutlinedInput-root': { borderRadius: 2 }, '& label': { fontSize: '0.8rem' }, '& input': { fontSize: '0.84rem' } };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs"
      PaperProps={{ sx: { bgcolor: '#FDFAF7', borderRadius: 3, border: `1px solid ${AG_PURPLE_BORDER}`, backgroundImage: `linear-gradient(135deg, ${AG_PURPLE_LIGHT} 0%, transparent 55%)` } }}>
      <Box sx={{ px: 2.5, pt: 2.5, pb: 1.5, display: 'flex', alignItems: 'center', gap: 1.5, borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
        <Avatar sx={{ bgcolor: AG_PURPLE_LIGHT, border: `1.5px solid ${AG_PURPLE_BORDER}`, width: 38, height: 38 }}>
          {isEdit ? <EditIcon sx={{ fontSize: 17, color: AG_PURPLE }} /> : <PersonAddIcon sx={{ fontSize: 17, color: AG_PURPLE }} />}
        </Avatar>
        <Box sx={{ flex: 1 }}>
          <Typography fontWeight={800} sx={{ fontSize: '0.9rem', color: AG_PURPLE }}>{isEdit ? 'Editar Agente' : 'Novo Agente de Campo'}</Typography>
          <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.66rem' }}>{isEdit ? `ID: ${initial?.id?.slice(0, 14)}…` : 'Preencha os dados do agente'}</Typography>
        </Box>
        <IconButton size="small" onClick={onClose} sx={{ color: 'text.secondary' }}><CloseIcon sx={{ fontSize: 16 }} /></IconButton>
      </Box>
      <DialogContent sx={{ pt: 2, pb: 1 }}>
        <TextField fullWidth size="small" label="Nome completo / ID *" placeholder="Ex: João Manuel Silva"
          value={form.nome} onChange={handleNome} error={!!errs.nome} helperText={errs.nome || ''}
          InputProps={{ startAdornment: <InputAdornment position="start"><PersonAddIcon sx={{ fontSize: 15, color: 'text.secondary' }} /></InputAdornment> }} sx={SX} />
        <Grid container spacing={1}>
          <Grid item xs={6}>
            <TextField fullWidth size="small" label="Bairro de actuação *" placeholder="Ex: Soquipiri"
              value={form.bairro} onChange={handleBairro} error={!!errs.bairro} helperText={errs.bairro || ''} sx={SX} />
          </Grid>
          <Grid item xs={6}>
            <TextField fullWidth size="small" label="Província" placeholder="Uíge"
              value={form.provincia} onChange={handleProvincia} sx={SX} />
          </Grid>
        </Grid>
        <TextField fullWidth size="small" label="Telefone" type="tel" placeholder="+244 9XX XXX XXX"
          value={form.telefone} onChange={handleTelefone}
          InputProps={{ startAdornment: <InputAdornment position="start"><PhoneIcon sx={{ fontSize: 15, color: 'text.secondary' }} /></InputAdornment> }} sx={SX} />
        <TextField fullWidth size="small" label="Cargo / Função" placeholder="Ex: Técnico de Saúde"
          value={form.cargo} onChange={handleCargo}
          InputProps={{ startAdornment: <InputAdornment position="start"><WorkIcon sx={{ fontSize: 15, color: 'text.secondary' }} /></InputAdornment> }} sx={SX} />
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 1.5, py: 1, borderRadius: 2, mt: .5, bgcolor: form.ativo ? 'rgba(13,27,94,0.06)' : 'rgba(0,0,0,0.03)', border: `1px solid ${form.ativo ? 'rgba(13,27,94,0.2)' : 'rgba(0,0,0,0.1)'}`, transition: 'all .2s' }}>
          <Box>
            <Typography sx={{ fontSize: '0.8rem', fontWeight: 600 }}>Estado do agente</Typography>
            <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.66rem' }}>{form.ativo ? 'Activo — pode registar casos' : 'Inactivo — sem acesso ao sistema'}</Typography>
          </Box>
          <Switch checked={form.ativo} onChange={handleAtivo} size="small"
            sx={{ '& .MuiSwitch-thumb': { bgcolor: form.ativo ? '#0D1B5E' : undefined }, '& .MuiSwitch-track': { bgcolor: form.ativo ? 'rgba(13,27,94,0.4) !important' : undefined } }} />
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 2.5, py: 2, gap: 1 }}>
        <Button onClick={onClose} variant="outlined" color="inherit" size="small" sx={{ borderRadius: 2, fontSize: '0.74rem', borderColor: 'rgba(255,255,255,0.15)', color: 'text.secondary' }}>Cancelar</Button>
        <Button onClick={handleSave} variant="contained" size="small" disabled={saving}
          startIcon={saving ? <CircularProgress size={13} color="inherit" /> : null}
          sx={{ borderRadius: 2, fontSize: '0.78rem', fontWeight: 700, bgcolor: AG_PURPLE, '&:hover': { bgcolor: '#6d28d9' }, boxShadow: `0 2px 8px ${AG_PURPLE}44` }}>
          {saving ? 'A guardar…' : isEdit ? 'Guardar alterações' : 'Criar agente'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

// ─── AgenteCard ───────────────────────────────────────────────────────────────
function AgenteCard({ agente, currentUser, onEdit, onDelete, onToggle }) {
  const [anchor, setAnchor] = useState(null);
  const isMe = agente.nome?.toLowerCase() === currentUser?.toLowerCase();
  const color = agAvatarColor(agente.nome);
  return (
    <Card elevation={0} sx={{ mb: 1, borderRadius: 2.5, overflow: 'hidden', border: `1px solid ${isMe ? AG_PURPLE_BORDER : agente.ativo ? 'rgba(13,27,94,0.2)' : 'rgba(0,0,0,0.08)'}`, bgcolor: isMe ? `${AG_PURPLE}0a` : 'background.paper', opacity: agente.ativo ? 1 : 0.58, transition: 'all .2s', '&:hover': { borderColor: isMe ? AG_PURPLE_BORDER : 'rgba(0,0,0,0.2)', transform: 'translateY(-1px)' } }}>
      <Box sx={{ height: 3, bgcolor: isMe ? AG_PURPLE : agente.ativo ? '#0D1B5E' : 'rgba(0,0,0,0.08)' }} />
      <Box sx={{ p: 1.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.2 }}>
          <Avatar sx={{ bgcolor: color, width: 40, height: 40, fontSize: '0.85rem', fontWeight: 700, flexShrink: 0 }}>{agInitials(agente.nome)}</Avatar>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: .6, flexWrap: 'wrap', mb: .2 }}>
              <Typography fontWeight={700} noWrap sx={{ fontSize: '0.87rem', color: isMe ? AG_PURPLE : 'text.primary' }}>{agente.nome}</Typography>
              {isMe && <Chip label="EU" size="small" sx={{ height: 16, fontSize: '0.57rem', fontWeight: 700, bgcolor: AG_PURPLE_LIGHT, color: AG_PURPLE, border: `1px solid ${AG_PURPLE_BORDER}` }} />}
              <Chip label={agente.ativo ? 'ACTIVO' : 'INACTIVO'} size="small" sx={{ height: 17, fontSize: '0.57rem', fontWeight: 700, ml: 'auto', flexShrink: 0, bgcolor: agente.ativo ? 'rgba(13,27,94,0.08)' : 'rgba(0,0,0,0.04)', color: agente.ativo ? '#0D1B5E' : 'text.disabled', border: `1px solid ${agente.ativo ? 'rgba(13,27,94,0.2)' : 'rgba(0,0,0,0.1)'}` }} />
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: .4 }}>
              <LocationIcon sx={{ fontSize: 11, color: 'text.disabled' }} />
              <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.69rem' }}>{[agente.bairro, agente.provincia].filter(Boolean).join(', ') || '—'}</Typography>
            </Box>
          </Box>
          <IconButton size="small" onClick={e => setAnchor(e.currentTarget)} sx={{ mt: -.3, color: 'text.disabled', '&:hover': { color: 'text.primary' } }}>
            <MoreVertIcon sx={{ fontSize: 17 }} />
          </IconButton>
          <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={() => setAnchor(null)} PaperProps={{ sx: { bgcolor: '#FDFAF7', border: '1px solid rgba(13,27,94,0.1)', borderRadius: 2, minWidth: 176 } }}>
            <MenuItem onClick={() => { onEdit(agente); setAnchor(null); }} sx={{ fontSize: '0.82rem', gap: 1.2 }}><EditIcon sx={{ fontSize: 16, color: '#0D1B5E' }} /> Editar dados</MenuItem>
            <MenuItem onClick={() => { onToggle(agente); setAnchor(null); }} sx={{ fontSize: '0.82rem', gap: 1.2 }}>
              {agente.ativo ? <><CancelIcon sx={{ fontSize: 16, color: '#fbbc05' }} /> Desactivar</> : <><CheckCircleIcon sx={{ fontSize: 16, color: '#0D1B5E' }} /> Activar</>}
            </MenuItem>
            <Divider sx={{ borderColor: 'rgba(255,255,255,0.07)', my: .5 }} />
            <MenuItem onClick={() => { onDelete(agente); setAnchor(null); }} sx={{ fontSize: '0.82rem', gap: 1.2, color: '#ea4335' }}><DeleteIcon sx={{ fontSize: 16 }} /> Eliminar</MenuItem>
          </Menu>
        </Box>
        <Box sx={{ display: 'flex', gap: .8, mt: 1.1, pl: 6.5 }}>
          <Button size="small" variant="outlined" startIcon={<EditIcon sx={{ fontSize: 13 }} />} onClick={() => onEdit(agente)}
            sx={{ fontSize: '0.67rem', py: .35, px: 1.1, borderRadius: 1.5, fontWeight: 600, borderColor: 'rgba(13,27,94,0.3)', color: '#0D1B5E', '&:hover': { bgcolor: 'rgba(13,27,94,0.08)' } }}>Editar</Button>
          <Button size="small" variant="outlined" onClick={() => onToggle(agente)}
            sx={{ fontSize: '0.67rem', py: .35, px: 1.1, borderRadius: 1.5, fontWeight: 600, borderColor: agente.ativo ? 'rgba(251,188,5,0.3)' : 'rgba(13,27,94,0.3)', color: agente.ativo ? '#fbbc05' : '#0D1B5E', '&:hover': { bgcolor: agente.ativo ? 'rgba(251,188,5,0.07)' : 'rgba(13,27,94,0.07)' } }}>
            {agente.ativo ? 'Desactivar' : 'Activar'}
          </Button>
          <IconButton size="small" onClick={() => onDelete(agente)} sx={{ ml: 'auto', color: 'rgba(234,67,53,0.5)', '&:hover': { color: '#ea4335', bgcolor: 'rgba(234,67,53,0.08)' } }}><DeleteIcon sx={{ fontSize: 15 }} /></IconButton>
        </Box>
      </Box>
    </Card>
  );
}

// ─── AgentesPanel ─────────────────────────────────────────────────────────────
function AgentesPanel({ currentUser = '' }) {
  const [agentes, setAgentes] = useState([]);
  const [loadingAg, setLoadingAg] = useState(true);
  const [savingAg, setSavingAg] = useState(false);
  const [searchAg, setSearchAg] = useState('');
  const [filterAt, setFilterAt] = useState('todos');
  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [delTarget, setDelTarget] = useState(null);
  const [snackAg, setSnackAg] = useState(null);
  const showSnackAg = useCallback((msg, sev = 'success') => setSnackAg({ msg, sev }), []);

  useEffect(() => {
    setLoadingAg(true);
    const r = ref(database, 'agentes-campo');
    const unsub = onValue(r, snap => {
      const data = snap.val() || {};
      setAgentes(Object.entries(data).map(([id, v]) => ({ id, ...v })).sort((a, b) => (a.nome || '').localeCompare(b.nome || '')));
      setLoadingAg(false);
    }, err => { showSnackAg('Erro: ' + err.message, 'error'); setLoadingAg(false); });
    return () => { unsub(); off(r); };
  }, [showSnackAg]);

  const filtered = useMemo(() => {
    let list = agentes;
    if (searchAg) { const q = searchAg.toLowerCase(); list = list.filter(a => (a.nome || '').toLowerCase().includes(q) || (a.bairro || '').toLowerCase().includes(q) || (a.telefone || '').includes(searchAg)); }
    if (filterAt === 'ativos')   list = list.filter(a => a.ativo);
    if (filterAt === 'inativos') list = list.filter(a => !a.ativo);
    return list;
  }, [agentes, searchAg, filterAt]);

  const statsAg = useMemo(() => ({ total: agentes.length, ativos: agentes.filter(a => a.ativo).length, inativos: agentes.filter(a => !a.ativo).length }), [agentes]);

  const handleSaveAg = useCallback(async dados => {
    setSavingAg(true);
    try {
      if (editTarget) { await update(ref(database, `agentes-campo/${editTarget.id}`), dados); showSnackAg('Agente actualizado'); }
      else { await push(ref(database, 'agentes-campo'), { ...dados, criadoEm: new Date().toISOString(), criadoPor: currentUser }); showSnackAg('Agente criado com sucesso'); }
      setFormOpen(false); setEditTarget(null);
    } catch (e) { showSnackAg('Erro ao guardar: ' + e.message, 'error'); }
    finally { setSavingAg(false); }
  }, [editTarget, currentUser, showSnackAg]);

  const handleToggleAg = useCallback(async ag => {
    try { await update(ref(database, `agentes-campo/${ag.id}`), { ativo: !ag.ativo, actualizadoEm: new Date().toISOString() }); showSnackAg(ag.ativo ? 'Agente desactivado' : 'Agente activado'); }
    catch (e) { showSnackAg('Erro: ' + e.message, 'error'); }
  }, [showSnackAg]);

  const handleDeleteAg = useCallback(async () => {
    if (!delTarget) return;
    try { await remove(ref(database, `agentes-campo/${delTarget.id}`)); showSnackAg('Agente eliminado'); }
    catch (e) { showSnackAg('Erro: ' + e.message, 'error'); }
    finally { setDelTarget(null); }
  }, [delTarget, showSnackAg]);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      <Box sx={{ flexShrink: 0, px: 2, pt: 2, pb: 1.5, borderBottom: '1px solid rgba(13,27,94,0.1)', background: `linear-gradient(135deg, ${AG_PURPLE}08 0%, transparent 55%)` }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Avatar sx={{ bgcolor: AG_PURPLE_LIGHT, border: `1.5px solid ${AG_PURPLE_BORDER}`, width: 32, height: 32 }}><PeopleIcon sx={{ fontSize: 15, color: AG_PURPLE }} /></Avatar>
            <Box>
              <Typography fontWeight={800} sx={{ fontSize: '0.87rem', lineHeight: 1.2, color: AG_PURPLE }}>Agentes de Campo</Typography>
              <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.64rem' }}>{loadingAg ? '…' : `${statsAg.total} registados`}</Typography>
            </Box>
          </Box>
          <Button variant="contained" size="small" startIcon={<PersonAddIcon sx={{ fontSize: 14 }} />}
            onClick={() => { setEditTarget(null); setFormOpen(true); }}
            sx={{ bgcolor: AG_PURPLE, '&:hover': { bgcolor: '#6d28d9' }, borderRadius: 2, fontSize: '0.71rem', fontWeight: 700, boxShadow: `0 2px 8px ${AG_PURPLE}44`, px: 1.4 }}>Novo</Button>
        </Box>
        <Grid container spacing={.8} sx={{ mb: 1.5 }}>
          {[{ label: 'Total', value: statsAg.total, color: AG_PURPLE, key: 'todos' }, { label: 'Activos', value: statsAg.ativos, color: '#0D1B5E', key: 'ativos' }, { label: 'Inactivos', value: statsAg.inativos, color: 'text.disabled', key: 'inativos' }].map(({ label, value, color, key }) => (
            <Grid item xs={4} key={label}>
              <Card elevation={0} onClick={() => setFilterAt(f => f === key ? 'todos' : key)}
                sx={{ p: 1, textAlign: 'center', cursor: 'pointer', borderRadius: 2, transition: 'all .2s', border: `1px solid ${filterAt === key ? (color === AG_PURPLE ? AG_PURPLE_BORDER : `${color}35`) : 'rgba(13,27,94,0.08)'}`, bgcolor: filterAt === key ? (color === AG_PURPLE ? AG_PURPLE_LIGHT : `${color}12`) : 'transparent', '&:hover': { borderColor: 'rgba(13,27,94,0.2)' } }}>
                <Typography fontWeight={800} sx={{ fontSize: '1.05rem', color, lineHeight: 1 }}>{loadingAg ? <Skeleton width={20} sx={{ mx: 'auto' }} /> : value}</Typography>
                <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.59rem', letterSpacing: .3 }}>{label}</Typography>
              </Card>
            </Grid>
          ))}
        </Grid>
        <TextField fullWidth size="small" placeholder="Pesquisar nome, bairro, telefone…" value={searchAg} onChange={e => setSearchAg(e.target.value)}
          InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon sx={{ fontSize: 15, color: 'text.secondary' }} /></InputAdornment>, endAdornment: searchAg ? <InputAdornment position="end"><IconButton size="small" onClick={() => setSearchAg('')}><CloseIcon sx={{ fontSize: 13 }} /></IconButton></InputAdornment> : null, sx: { borderRadius: 2, fontSize: '0.81rem' } }} />
      </Box>
      <Box sx={{ flex: 1, overflow: 'auto', px: 1.5, pt: 1.5, pb: 2 }}>
        {loadingAg ? Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} elevation={0} sx={{ mb: 1, borderRadius: 2.5, p: 1.5, border: '1px solid rgba(13,27,94,0.08)' }}>
            <Box sx={{ display: 'flex', gap: 1.2 }}><Skeleton variant="circular" width={40} height={40} /><Box sx={{ flex: 1 }}><Skeleton width="58%" height={16} sx={{ mb: .5 }} /><Skeleton width="38%" height={13} /></Box></Box>
          </Card>
        )) : filtered.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 5 }}>
            <PersonOffIcon sx={{ fontSize: 46, color: 'text.disabled', mb: 1.5 }} />
            <Typography color="text.disabled" sx={{ fontSize: '0.86rem' }}>{agentes.length === 0 ? 'Nenhum agente registado' : `Sem resultados para "${searchAg}"`}</Typography>
            {agentes.length === 0 && <Button variant="outlined" size="small" startIcon={<PersonAddIcon />} onClick={() => { setEditTarget(null); setFormOpen(true); }} sx={{ mt: 2, borderRadius: 2, borderColor: AG_PURPLE_BORDER, color: AG_PURPLE }}>Criar primeiro agente</Button>}
          </Box>
        ) : filtered.map(ag => (
          <AgenteCard key={ag.id} agente={ag} currentUser={currentUser} onEdit={a => { setEditTarget(a); setFormOpen(true); }} onDelete={a => setDelTarget(a)} onToggle={handleToggleAg} />
        ))}
      </Box>
      <AgenteFormDialog open={formOpen} onClose={() => { setFormOpen(false); setEditTarget(null); }} onSave={handleSaveAg} initial={editTarget} saving={savingAg} />
      <Dialog open={Boolean(delTarget)} onClose={() => setDelTarget(null)} PaperProps={{ sx: { bgcolor: '#FDFAF7', borderRadius: 3, border: '1px solid rgba(234,67,53,0.2)', maxWidth: 340 } }}>
        <DialogTitle sx={{ fontSize: '0.94rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 1 }}>
          <Avatar sx={{ bgcolor: 'rgba(234,67,53,0.12)', width: 34, height: 34 }}><DeleteIcon sx={{ fontSize: 17, color: '#ea4335' }} /></Avatar>
          Eliminar agente?
        </DialogTitle>
        <DialogContent><Typography sx={{ fontSize: '0.84rem', color: 'text.secondary' }}>Tem a certeza que deseja eliminar <strong style={{ color: 'white' }}>{delTarget?.nome}</strong>? Esta acção não pode ser desfeita.</Typography></DialogContent>
        <DialogActions sx={{ px: 2.5, pb: 2 }}>
          <Button onClick={() => setDelTarget(null)} variant="outlined" color="inherit" size="small" sx={{ borderRadius: 2, borderColor: 'rgba(0,0,0,0.18)', color: 'text.secondary' }}>Cancelar</Button>
          <Button onClick={handleDeleteAg} variant="contained" color="error" size="small" sx={{ borderRadius: 2, fontWeight: 700 }}>Eliminar</Button>
        </DialogActions>
      </Dialog>
      <Snackbar open={Boolean(snackAg)} autoHideDuration={3200} onClose={() => setSnackAg(null)} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert severity={snackAg?.sev || 'success'} onClose={() => setSnackAg(null)} sx={{ borderRadius: 2, minWidth: 210 }} variant="filled">{snackAg?.msg}</Alert>
      </Snackbar>
    </Box>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// COMPONENTE PRINCIPAL — MapaCasos
// ══════════════════════════════════════════════════════════════════════════════
export default function MapaCasos() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isTablet  = useMediaQuery(theme.breakpoints.between('sm', 'lg'));
  const isDesk    = useMediaQuery(theme.breakpoints.up('lg'));

  const [isDark, setIsDark] = useState(true);
  const sigesTheme = useMemo(() => buildSigesTheme(isDark), [isDark]);

  // dados
  const [todosCasos, setTodosCasos] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [lastUpdate, setLast]       = useState(null);
  const [mapReady, setMapReady]     = useState(false);
  const [doencaActiva, setDoencaActiva] = useState('todas');

  // mapa
  const [center, setCenter]   = useState({ lat: -7.2375, lng: 15.0581 });
  const [zoom, setZoom]       = useState(8);
  const [mapType, setMapType] = useState('roadmap');
  const [viewMode, setVM]     = useState('casos');
  const [heatmap, setHeatmap] = useState(false);
  const [infoId, setInfoId]   = useState(null);

  // ui
  const [sel, setSel]           = useState(null);
  const [detailOpen, setDetail] = useState(false);
  const [sidebar, setSidebar]   = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [legend, setLegend]     = useState(true);
  const [moreAnchor, setMore]   = useState(null);
  const [dateDlg, setDateDlg]   = useState(null);
  const [notifs, setNotifs]     = useState([]);
  const [showNotif, setShowN]   = useState(false);
  const [previewOpen, setPreviewOpen]     = useState(false);
  const [previewUrl, setPreviewUrl]       = useState(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [mobileTab, setMobileTab] = useState(0);
  const [sideTab, setSideTab]     = useState(0);
  const [showMenuTools]           = useState(true);

  // filtros
  const [F, setFiltros] = useState({ busca: '', status: 'todos', gravidade: 'todos', bairro: 'todos', dateFrom: null, dateTo: null });
  const setF    = (k, v) => setFiltros(p => ({ ...p, [k]: v }));
  const clearF  = () => setFiltros({ busca: '', status: 'todos', gravidade: 'todos', bairro: 'todos', dateFrom: null, dateTo: null });
  const nActiveF = Object.entries(F).filter(([k, v]) => v && v !== 'todos' && !(k === 'busca' && v === '')).length;

  useEffect(() => { setSidebar(isDesk); }, [isDesk]);

  const addN = useCallback((msg, sev = 'info') => { setNotifs(p => [...p, { id: Date.now(), msg, sev }]); setShowN(true); }, []);

  const casos = useMemo(() => doencaActiva === 'todas' ? todosCasos : todosCasos.filter(c => c.doenca === doencaActiva), [todosCasos, doencaActiva]);
  const contagensPorDoenca = useMemo(() => todosCasos.reduce((acc, c) => { acc[c.doenca] = (acc[c.doenca] || 0) + 1; return acc; }, {}), [todosCasos]);
  const grupos = useMemo(() => groupByBairro(casos), [casos]);
  const bairroOpts = useMemo(() => ['todos', ...Object.keys(grupos).sort()], [grupos]);

  const casosF = useMemo(() => casos.filter(c => {
    const q = F.busca.toLowerCase();
    if (q && !c.agente.toLowerCase().includes(q) && !c.id.toLowerCase().includes(q) && !c.bairro?.toLowerCase().includes(q) && !(DOENCAS[c.doenca]?.label || '').toLowerCase().includes(q)) return false;
    if (F.status !== 'todos' && c.status !== F.status) return false;
    if (F.gravidade !== 'todos' && c.gravidade !== F.gravidade) return false;
    if (F.bairro !== 'todos' && c.bairro !== F.bairro) return false;
    if (F.dateFrom && isBefore(new Date(c.timestamp), F.dateFrom)) return false;
    if (F.dateTo   && isAfter(new Date(c.timestamp), F.dateTo))   return false;
    return true;
  }), [casos, F]);

  const gruposF = useMemo(() => groupByBairro(casosF), [casosF]);

  const stats = useMemo(() => ({
    total: todosCasos.length, casosActivos: casos.length, filtrados: casosF.length,
    confirmados: casos.filter(c => c.status === 'confirmado').length,
    suspeitos:   casos.filter(c => c.status === 'suspeito').length,
    pendentes:   casos.filter(c => c.status === 'pendente-analise').length,
    descartados: casos.filter(c => c.status === 'descartado').length,
    criticos: casos.filter(c => c.gravidade === 'critico').length,
    severos:  casos.filter(c => c.gravidade === 'severa').length,
    moderados:casos.filter(c => c.gravidade === 'moderada').length,
    leves:    casos.filter(c => c.gravidade === 'leve').length,
    bairros: Object.keys(grupos).length,
    doencasActivas: Object.keys(contagensPorDoenca).filter(k => (contagensPorDoenca[k] || 0) > 0).length,
  }), [todosCasos, casos, casosF, grupos, contagensPorDoenca]);

  const ia = useMemo(() => todosCasos.length > 0 ? gerarIA(stats, grupos, casos) : 'Sem dados. Aguardando registos da Província do Uíge…', [stats, grupos, casos, todosCasos]);

  const calculateBounds = useCallback((list) => {
    if (!list || list.length === 0) return { center: { lat: -7.2375, lng: 15.0581 }, zoom: 8 };
    const valid = list.filter(c => c.coordenadas && !isNaN(c.coordenadas.lat) && !isNaN(c.coordenadas.lng));
    if (valid.length === 0) return { center: { lat: -7.2375, lng: 15.0581 }, zoom: 8 };
    let minLat = Math.min(...valid.map(c => c.coordenadas.lat)), maxLat = Math.max(...valid.map(c => c.coordenadas.lat));
    let minLng = Math.min(...valid.map(c => c.coordenadas.lng)), maxLng = Math.max(...valid.map(c => c.coordenadas.lng));
    const lm = (maxLat - minLat) * 0.1, lgm = (maxLng - minLng) * 0.1;
    minLat = Math.max(-90, minLat - lm); maxLat = Math.min(90, maxLat + lm);
    minLng = Math.max(-180, minLng - lgm); maxLng = Math.min(180, maxLng + lgm);
    const center = { lat: (minLat + maxLat) / 2, lng: (minLng + maxLng) / 2 };
    const d = Math.max(maxLat - minLat, maxLng - minLng);
    const zoom = d < 0.01 ? 15 : d < 0.05 ? 13 : d < 0.1 ? 11 : d < 0.5 ? 9 : d < 1 ? 7 : 8;
    return { center, zoom };
  }, []);

  useEffect(() => {
    if (casosF.length > 0 && mapReady) {
      const { center: nc, zoom: nz } = calculateBounds(casosF);
      setCenter(nc); setZoom(nz);
    }
  }, [casosF, mapReady, calculateBounds]);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    const unsubscribers = [];
    let loadedCount = 0;
    const allCasos = {};
    const dbRefs = Object.entries(DOENCAS);
    dbRefs.forEach(([doencaKey, doencaInfo]) => {
      const r = ref(database, doencaInfo.db);
      const unsub = onValue(r, snap => {
        if (!alive) return;
        const data = snap.val();
        allCasos[doencaKey] = data
          ? Object.entries(data).map(([id, c]) => ({ id, doenca: doencaKey, agente: c.agente || 'Desconhecido', coordenadas: { lat: parseFloat(c.coordenadas?.lat) || 0, lng: parseFloat(c.coordenadas?.lng) || 0, precisao: c.coordenadas?.precisao || 100 }, dataHora: c.dataHora || '—', dispositivo: c.dispositivo || '—', gravidade: c.gravidade || 'leve', status: c.tipoCaso || c.status || 'pendente-analise', timestamp: c.timestamp || Date.now(), bairro: c.bairro || 'Desconhecido', notas: c.notas || '' }))
          : [];
        loadedCount++;
        if (loadedCount >= dbRefs.length && alive) {
          const merged = Object.values(allCasos).flat();
          setTodosCasos(merged); setLast(new Date());
          const { center: nc, zoom: nz } = calculateBounds(merged);
          setCenter(nc); setZoom(nz);
          setLoading(false); setMapReady(true);
          const doencasCount = Object.values(allCasos).filter(a => a.length > 0).length;
          if (merged.length > 0) addN(`${merged.length} casos carregados (${doencasCount} doenças)`, 'success');
        }
      }, err => { if (alive) { addN('Erro: ' + err.message, 'error'); loadedCount++; if (loadedCount >= dbRefs.length) { setLoading(false); setMapReady(true); } } });
      unsubscribers.push(() => { unsub(); off(r); });
    });
    return () => { alive = false; unsubscribers.forEach(u => u()); };
  }, [addN, calculateBounds]);

  const goToCase  = useCallback(caso => { setSel(caso); setCenter(caso.coordenadas); setZoom(17); setInfoId(caso.id); setDetail(true); if (isMobile) setMobileTab(0); else if (!isDesk) setSidebar(false); }, [isDesk, isMobile]);
  const goToGroup = useCallback((b, g) => { setCenter(g.coordenadas); setZoom(15); setInfoId(`g-${b}`); setSel({ id: `g-${b}`, bairro: b, agente: `${g.casos.length} casos`, status: 'agrupado', gravidade: '—', coordenadas: g.coordenadas, dataHora: '—', dispositivo: '—', notas: `Conf: ${g.confirmados} | Susp: ${g.suspeitos} | Pend: ${g.pendentes}`, _g: g }); setDetail(true); if (isMobile) setMobileTab(0); else if (!isDesk) setSidebar(false); }, [isDesk, isMobile]);
  const reload = () => { setLoading(true); setTimeout(() => { setLoading(false); addN('Dados actualizados', 'success'); }, 1500); };

  const exportCSV = useCallback(() => {
    try {
      const h = ['ID', 'Doença', 'Agente', 'Bairro', 'Status', 'Gravidade', 'Data/Hora', 'Lat', 'Lng', 'Notas'];
      const rows = casosF.map(c => [c.id, DOENCAS[c.doenca]?.label || c.doenca, c.agente, c.bairro, c.status, c.gravidade, c.dataHora, c.coordenadas.lat, c.coordenadas.lng, c.notas].map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','));
      const blob = new Blob([[h.join(','), ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
      const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `siges_${format(new Date(), 'yyyyMMdd_HHmm')}.csv` });
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      addN(`CSV exportado — ${casosF.length} casos`, 'success');
    } catch (e) { addN('Erro CSV: ' + e.message, 'error'); }
  }, [casosF, addN]);

  const previewPDF = useCallback(async () => {
    setPreviewLoading(true);
    try {
      const blob = await pdf(<RelatorioPDF casos={casosF} stats={stats} ia={ia} />).toBlob();
      const url = URL.createObjectURL(blob);
      setPreviewUrl(url); setPreviewOpen(true);
    } catch (e) { addN('Erro ao gerar pré-visualização: ' + e.message, 'error'); }
    finally { setPreviewLoading(false); }
  }, [casosF, stats, ia, addN]);

  const closePDFPreview = useCallback(() => { setPreviewOpen(false); if (previewUrl) { URL.revokeObjectURL(previewUrl); setPreviewUrl(null); } }, [previewUrl]);
  const downloadFromPreview = useCallback(() => { if (!previewUrl) return; const a = Object.assign(document.createElement('a'), { href: previewUrl, download: `siges_${format(new Date(), 'yyyyMMdd_HHmm')}.pdf` }); document.body.appendChild(a); a.click(); document.body.removeChild(a); addN('PDF baixado!', 'success'); }, [previewUrl, addN]);
  const share = useCallback(async () => { const text = `SIGES — Uíge\n${stats.total} casos | ${stats.confirmados} confirmados | ${stats.doencasActivas} doenças | ${stats.bairros} bairros\n${new Date().toLocaleDateString('pt-AO')}`; if (navigator.share) { await navigator.share({ title: 'SIGES — Uíge', text }).catch(() => {}); } else { await navigator.clipboard.writeText(text).catch(() => {}); addN('Resumo copiado!', 'info'); } }, [stats, addN]);

  // ── FilterPanel ────────────────────────────────────────────────────────────
  const FilterPanel = () => {
    const theme = useTheme();
    const textColor = theme.palette.text.primary;
    const textSecondary = theme.palette.text.secondary;
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
        <Box sx={{ px: 2, py: 1.5, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid rgba(13,27,94,0.1)', flexShrink: 0 }}>
          <Typography variant="subtitle2" fontWeight={700} sx={{ fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: .8, color: textColor }}>
            <FilterIcon sx={{ fontSize: 16, color: 'primary.main' }} /> Filtros
            {nActiveF > 0 && <Chip label={nActiveF} color="primary" size="small" sx={{ height: 18, fontSize: '0.62rem', ml: .5 }} />}
          </Typography>
          <Box sx={{ display: 'flex', gap: .5 }}>
            {nActiveF > 0 && <Tooltip title="Limpar"><IconButton size="small" onClick={clearF} color="warning"><ClearAllIcon sx={{ fontSize: 16 }} /></IconButton></Tooltip>}
            <IconButton size="small" onClick={() => setFilterOpen(false)}><CloseIcon sx={{ fontSize: 16 }} /></IconButton>
          </Box>
        </Box>
        <Box sx={{ p: 2, overflow: 'auto', flex: 1 }}>
          <TextField fullWidth size="small" placeholder="Buscar ID, agente, bairro, doença…" value={F.busca} onChange={e => setF('busca', e.target.value)}
            InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon sx={{ fontSize: 17, color: textSecondary }} /></InputAdornment>, endAdornment: F.busca ? <InputAdornment position="end"><IconButton size="small" onClick={() => setF('busca', '')}><CloseIcon sx={{ fontSize: 13 }} /></IconButton></InputAdornment> : null, sx: { borderRadius: 2, fontSize: '0.83rem' } }} sx={{ mb: 2 }} />
          <FormControl fullWidth size="small" sx={{ mb: 1.5 }}>
            <InputLabel sx={{ fontSize: '0.78rem', color: textSecondary }}>Status</InputLabel>
            <Select value={F.status} label="Status" onChange={e => setF('status', e.target.value)} sx={{ borderRadius: 2, fontSize: '0.78rem', color: textColor }}>
              <MenuItem value="todos">Todos</MenuItem>
              <MenuItem value="confirmado">✗ Confirmado</MenuItem>
              <MenuItem value="suspeito">? Suspeito</MenuItem>
              <MenuItem value="pendente-analise">· Pendente</MenuItem>
              <MenuItem value="descartado">✓ Descartado</MenuItem>
            </Select>
          </FormControl>
          <FormControl fullWidth size="small" sx={{ mb: 1.5 }}>
            <InputLabel sx={{ fontSize: '0.78rem', color: textSecondary }}>Gravidade</InputLabel>
            <Select value={F.gravidade} label="Gravidade" onChange={e => setF('gravidade', e.target.value)} sx={{ borderRadius: 2, fontSize: '0.78rem', color: textColor }}>
              <MenuItem value="todos">Todas</MenuItem>
              <MenuItem value="critico">🔴 Crítico</MenuItem>
              <MenuItem value="severa">🟠 Severa</MenuItem>
              <MenuItem value="moderada">🟡 Moderada</MenuItem>
              <MenuItem value="leve">🟢 Leve</MenuItem>
            </Select>
          </FormControl>
          <FormControl fullWidth size="small" sx={{ mb: 1.5 }}>
            <InputLabel sx={{ fontSize: '0.78rem', color: textSecondary }}>Bairro</InputLabel>
            <Select value={F.bairro} label="Bairro" onChange={e => setF('bairro', e.target.value)} sx={{ borderRadius: 2, fontSize: '0.78rem', color: textColor }}>
              {bairroOpts.map(b => (
                <MenuItem key={b} value={b} sx={{ fontSize: '0.8rem' }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                    <span>{b === 'todos' ? 'Todos os bairros' : b}</span>
                    {b !== 'todos' && grupos[b] && <Chip label={grupos[b].casos.length} size="small" sx={{ ml: 1, height: 15, fontSize: '0.58rem', bgcolor: 'rgba(13,27,94,0.1)' }} />}
                  </Box>
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <Grid container spacing={1} sx={{ mb: 1.5 }}>
            <Grid item xs={6}><Button fullWidth variant={F.dateFrom ? 'contained' : 'outlined'} color="primary" size="small" startIcon={<DateRangeIcon sx={{ fontSize: 14 }} />} onClick={() => setDateDlg('from')} sx={{ borderRadius: 2, fontSize: '0.7rem', justifyContent: 'flex-start', textTransform: 'none' }}>{F.dateFrom ? format(F.dateFrom, 'dd/MM/yy') : 'De…'}</Button></Grid>
            <Grid item xs={6}><Button fullWidth variant={F.dateTo ? 'contained' : 'outlined'} color="primary" size="small" startIcon={<DateRangeIcon sx={{ fontSize: 14 }} />} onClick={() => setDateDlg('to')} sx={{ borderRadius: 2, fontSize: '0.7rem', justifyContent: 'flex-start', textTransform: 'none' }}>{F.dateTo ? format(F.dateTo, 'dd/MM/yy') : 'Até…'}</Button></Grid>
          </Grid>
        </Box>
        <Box sx={{ p: 2, borderTop: '1px solid rgba(13,27,94,0.12)', flexShrink: 0 }}>
          <Button fullWidth variant="contained" color="primary" onClick={() => setFilterOpen(false)} sx={{ borderRadius: 2, py: 1.2 }}>Ver resultados ({casosF.length} casos)</Button>
        </Box>
      </Box>
    );
  };

  // ── CaseList ───────────────────────────────────────────────────────────────
  const CaseList = () => {
    const theme = useTheme();
    const textColor = theme.palette.text.primary;
    const textSecondary = theme.palette.text.secondary;
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden', minHeight: 0 }}>
        <Box sx={{ px: 2, pt: 1.5, pb: 1, flexShrink: 0, borderBottom: '1px solid rgba(13,27,94,0.08)' }}>
          <TextField fullWidth size="small" placeholder="Buscar casos…" value={F.busca} onChange={e => setF('busca', e.target.value)}
            InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon sx={{ fontSize: 17, color: textSecondary }} /></InputAdornment>, endAdornment: F.busca ? <InputAdornment position="end"><IconButton size="small" onClick={() => setF('busca', '')}><CloseIcon sx={{ fontSize: 13 }} /></IconButton></InputAdornment> : null, sx: { borderRadius: 2, fontSize: '0.83rem' } }} />
          <Box sx={{ display: 'flex', gap: .5, mt: 1, justifyContent: 'space-between', alignItems: 'center' }}>
            <Box sx={{ display: 'flex', gap: .4 }}>
              <Chip label={`${casosF.length} casos`} color="primary" size="small" sx={{ height: 20, fontSize: '0.65rem' }} />
              {nActiveF > 0 && <Chip label={`${nActiveF} filtro${nActiveF > 1 ? 's' : ''}`} color="warning" size="small" sx={{ height: 20, fontSize: '0.65rem' }} onDelete={clearF} />}
            </Box>
            <Box sx={{ display: 'flex', gap: .3 }}>
              <IconButton size="small" onClick={() => setFilterOpen(true)} sx={{ bgcolor: nActiveF > 0 ? 'rgba(13,27,94,0.1)' : 'rgba(13,27,94,0.05)', color: nActiveF > 0 ? 'primary.main' : textSecondary, borderRadius: 1.5, width: 32, height: 32 }}>
                <Badge badgeContent={nActiveF || undefined} color="warning" variant="dot"><FilterIcon sx={{ fontSize: 16 }} /></Badge>
              </IconButton>
              <IconButton size="small" onClick={() => setVM(v => v === 'casos' ? 'agrupado' : 'casos')} sx={{ bgcolor: 'rgba(0,0,0,0.05)', borderRadius: 1.5, width: 32, height: 32, color: viewMode === 'agrupado' ? 'primary.main' : textSecondary }}>
                {viewMode === 'casos' ? <LocationCityIcon sx={{ fontSize: 16 }} /> : <PeopleIcon sx={{ fontSize: 16 }} />}
              </IconButton>
            </Box>
          </Box>
        </Box>
        <List dense sx={{ flex: 1, overflow: 'auto', pt: 0, pb: 1 }}>
          {casosF.length === 0
            ? <Box sx={{ p: 4, textAlign: 'center' }}><SearchIcon sx={{ fontSize: 40, color: textSecondary, mb: 1 }} /><Typography color={textSecondary}>Nenhum caso</Typography>{nActiveF > 0 && <Button size="small" onClick={clearF} sx={{ mt: 1 }}>Limpar filtros</Button>}</Box>
            : casosF.sort((a, b) => b.timestamp - a.timestamp).map(caso => {
                const doencaInfo = DOENCAS[caso.doenca];
                const cor = dc(caso.doenca);
                return (
                  <ListItem key={caso.id} disablePadding>
                    <ListItemButton selected={sel?.id === caso.id} onClick={() => goToCase(caso)}
                      sx={{ borderLeft: `3px solid ${cor}`, mx: 1, my: .3, borderRadius: 1.5, '&:hover': { bgcolor: 'rgba(13,27,94,0.08)' }, '&.Mui-selected': { bgcolor: 'rgba(13,27,94,0.12)' }, py: 1.2 }}>
                      <ListItemAvatar>
                        <Avatar sx={{ bgcolor: cor, width: 38, height: 38, fontSize: '1rem' }}>{doencaInfo?.icone || '🔍'}</Avatar>
                      </ListItemAvatar>
                      <Box sx={{ minWidth: 0, width: '100%' }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <Typography variant="body2" fontWeight={800} noWrap sx={{ fontSize: '0.82rem', flex: 1, mr: .5, color: cor }}>
                            {doencaInfo?.label || caso.doenca}
                          </Typography>
                          <Chip label={caso.gravidade} size="small" sx={{ bgcolor: gc(caso.gravidade), color: 'white', height: 17, fontSize: '0.6rem', flexShrink: 0 }} />
                        </Box>
                        <Typography variant="caption" noWrap sx={{ fontSize: '0.72rem', color: textSecondary }}>{caso.bairro} · {caso.agente}</Typography>
                        <Box sx={{ display: 'flex', gap: .3, mt: .2 }}>
                          <Chip label={caso.status} size="small" sx={{ bgcolor: sc(caso.status), color: 'white', height: 14, fontSize: '0.56rem' }} />
                          <Typography variant="caption" sx={{ fontSize: '0.65rem', alignSelf: 'center', color: textSecondary }}>{fdt(caso.dataHora).date}</Typography>
                        </Box>
                      </Box>
                    </ListItemButton>
                  </ListItem>
                );
              })
          }
        </List>
      </Box>
    );
  };

  // ── AnalysePanel ───────────────────────────────────────────────────────────
  const AnalysePanel = () => {
    const theme = useTheme();
    const textColor = theme.palette.text.primary;
    const textSecondary = theme.palette.text.secondary;
    return (
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minHeight: 0 }}>
        <Box sx={{ flex: 1, overflow: 'auto', p: 2 }}>
          <Typography variant="caption" sx={{ textTransform: 'uppercase', letterSpacing: 1, color: textColor, fontSize: '0.67rem', display: 'flex', alignItems: 'center', gap: .7, mb: 1.5 }}>
            <PublicIcon sx={{ fontSize: 14 }} /> Província do Uíge — Resumo
          </Typography>
          <Grid container spacing={1} sx={{ mb: 2 }}>
            {[
              { t: 'Total Casos', v: stats.total, c: '#0D1B5E', i: <BiotechIcon /> },
              { t: 'Doenças Activas', v: stats.doencasActivas, c: '#7b1fa2', i: <ScienceIcon /> },
              { t: 'Confirmados', v: stats.confirmados, c: '#ea4335', i: <WarningIcon /> },
              { t: 'Bairros', v: stats.bairros, c: '#00bcd4', i: <LocationCityIcon /> },
            ].map(({ t, v, c, i }) => (
              <Grid item xs={6} key={t}>
                <Card elevation={0} sx={{ p: 1.5, '&:hover': { transform: 'translateY(-2px)' }, transition: 'all .2s' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: .6 }}><Avatar sx={{ bgcolor: c, width: 28, height: 28, '& svg': { fontSize: 14 } }}>{i}</Avatar><Typography variant="caption" sx={{ fontSize: '0.68rem', color: textSecondary }}>{t}</Typography></Box>
                  <Typography fontWeight={800} color={c} sx={{ fontSize: '1.5rem' }}>{v}</Typography>
                </Card>
              </Grid>
            ))}
          </Grid>
          <Typography variant="caption" sx={{ textTransform: 'uppercase', letterSpacing: 1, color: textSecondary, fontSize: '0.67rem', mb: 1, display: 'flex', alignItems: 'center', gap: .6 }}>
            <BiotechIcon sx={{ fontSize: 13 }} /> Distribuição por Doença
          </Typography>
          <Box sx={{ mb: 2 }}>
            {Object.entries(contagensPorDoenca).sort(([, a], [, b]) => b - a).slice(0, 10).map(([doenca, count]) => {
              const info = DOENCAS[doenca];
              const pct = stats.total > 0 ? ((count / stats.total) * 100).toFixed(0) : 0;
              return (
                <Box key={doenca} sx={{ mb: .8 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: .3, alignItems: 'center' }}>
                    <Typography sx={{ fontSize: '0.72rem', display: 'flex', alignItems: 'center', gap: .5, fontWeight: 700, color: info?.cor || textColor }}>
                      <span>{info?.icone}</span> {info?.label || doenca}
                    </Typography>
                    <Typography sx={{ fontSize: '0.7rem', fontWeight: 800, color: info?.cor }}>{count} ({pct}%)</Typography>
                  </Box>
                  <Box sx={{ bgcolor: 'rgba(0,0,0,0.07)', borderRadius: 4, height: 5, overflow: 'hidden' }}>
                    <Box sx={{ bgcolor: info?.cor || '#546e7a', width: `${pct}%`, height: '100%', borderRadius: 4, transition: 'width .5s' }} />
                  </Box>
                </Box>
              );
            })}
          </Box>
          <Typography variant="caption" sx={{ textTransform: 'uppercase', letterSpacing: 1, color: textSecondary, fontSize: '0.67rem', mb: 1, display: 'block' }}>Status dos Casos</Typography>
          <Grid container spacing={1} sx={{ mb: 2 }}>
            {[{ t: 'Confirmados', v: stats.confirmados, c: '#ea4335' }, { t: 'Suspeitos', v: stats.suspeitos, c: '#fbbc05' }, { t: 'Pendentes', v: stats.pendentes, c: '#4285f4' }, { t: 'Descartados', v: stats.descartados, c: '#34a853' }].map(({ t, v, c }) => (
              <Grid item xs={6} key={t}><Card elevation={0} sx={{ p: 1.2 }}><Typography variant="caption" sx={{ fontSize: '0.68rem', color: textSecondary }}>{t}</Typography><Typography fontWeight={700} color={c} sx={{ fontSize: '1.2rem' }}>{v}</Typography><Typography variant="caption" sx={{ fontSize: '0.6rem', color: textSecondary }}>{stats.casosActivos > 0 ? ((v / stats.casosActivos) * 100).toFixed(0) : 0}%</Typography></Card></Grid>
            ))}
          </Grid>
          <Card elevation={0} sx={{ p: 1.8, border: '1px solid rgba(13,27,94,0.3)', mb: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
              <SmartToyIcon sx={{ fontSize: 16, color: textColor }} />
              <Typography variant="caption" sx={{ color: textColor, fontWeight: 700, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: .5 }}>Análise IA — SIGES</Typography>
            </Box>
            <Typography component="pre" sx={{ whiteSpace: 'pre-wrap', fontFamily: 'monospace', fontSize: '0.68rem', lineHeight: 1.7, color: textSecondary }}>{ia}</Typography>
          </Card>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', pb: 1 }}>
            <Button size="small" variant="outlined" color="primary" startIcon={<GetAppIcon />} onClick={exportCSV} sx={{ flex: 1, borderRadius: 2 }}>CSV</Button>
            <Button size="small" variant="outlined" color="primary" startIcon={previewLoading ? <CircularProgress size={13} color="inherit" /> : <PrintIcon />} onClick={previewPDF} disabled={previewLoading} sx={{ flex: 1, borderRadius: 2 }}>{previewLoading ? 'Gerando…' : 'PDF'}</Button>
            <Button size="small" variant="outlined" color="secondary" startIcon={<ShareIcon />} onClick={share} sx={{ flex: 1, borderRadius: 2 }}>Partilhar</Button>
          </Box>
        </Box>
      </Box>
    );
  };

  // ── SidePanel ──────────────────────────────────────────────────────────────
  const SidePanel = () => {
    const theme = useTheme();
    const textColor = theme.palette.text.primary;
    const textSecondary = theme.palette.text.secondary;
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
        <DoencaSelector doencaActiva={doencaActiva} setDoencaActiva={setDoencaActiva} contagens={contagensPorDoenca} />
        <Box sx={{ flexShrink: 0, borderBottom: '1px solid rgba(13,27,94,0.08)' }}>
          <Box sx={{ display: 'flex', px: 1.5, pt: .8, pb: 0, gap: .3 }}>
            {[
              { label: 'Lista',   icon: <ListNavIcon sx={{ fontSize: 12 }} />,    val: 0, color: 'primary.main',   activeBg: 'rgba(13,27,94,0.1)',  border: '#0D1B5E' },
              { label: 'Análise', icon: <DashboardIcon sx={{ fontSize: 12 }} />,  val: 1, color: 'secondary.main', activeBg: 'rgba(13,27,94,0.06)', border: '#162480' },
              { label: 'Agentes', icon: <PeopleIcon sx={{ fontSize: 12 }} />,     val: 2, color: AG_PURPLE,        activeBg: AG_PURPLE_LIGHT,       border: AG_PURPLE },
            ].map(({ label, icon, val, color, activeBg, border }) => (
              <Button key={val} size="small" onClick={() => setSideTab(val)} startIcon={icon}
                sx={{ flex: 1, borderRadius: '8px 8px 0 0', py: .65, fontSize: '0.7rem', fontWeight: sideTab === val ? 700 : 400, color: sideTab === val ? color : textSecondary, bgcolor: sideTab === val ? activeBg : 'transparent', borderBottom: sideTab === val ? `2px solid ${border}` : '2px solid transparent', '&:hover': { bgcolor: activeBg }, transition: 'all .18s', minWidth: 0 }}>
                {label}
              </Button>
            ))}
          </Box>
        </Box>
        {sideTab === 0 && (
          <>
            <Box sx={{ px: 2, pt: 1.5, pb: 1, borderBottom: '1px solid rgba(13,27,94,0.06)', flexShrink: 0 }}>
              <TextField fullWidth size="small" placeholder="Buscar…" value={F.busca} onChange={e => setF('busca', e.target.value)}
                InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon sx={{ fontSize: 17, color: textSecondary }} /></InputAdornment>, endAdornment: F.busca ? <InputAdornment position="end"><IconButton size="small" onClick={() => setF('busca', '')}><CloseIcon sx={{ fontSize: 13 }} /></IconButton></InputAdornment> : null, sx: { borderRadius: 2, fontSize: '0.83rem' } }} sx={{ mb: 1.5 }} />
              <Grid container spacing={1}>
                <Grid item xs={6}>
                  <FormControl fullWidth size="small">
                    <InputLabel sx={{ fontSize: '0.78rem', color: textSecondary }}>Status</InputLabel>
                    <Select value={F.status} label="Status" onChange={e => setF('status', e.target.value)} sx={{ borderRadius: 2, fontSize: '0.78rem', color: textColor }}>
                      <MenuItem value="todos">Todos</MenuItem>
                      <MenuItem value="confirmado">✗ Confirmado</MenuItem>
                      <MenuItem value="suspeito">? Suspeito</MenuItem>
                      <MenuItem value="pendente-analise">· Pendente</MenuItem>
                      <MenuItem value="descartado">✓ Descartado</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={6}>
                  <FormControl fullWidth size="small">
                    <InputLabel sx={{ fontSize: '0.78rem', color: textSecondary }}>Gravidade</InputLabel>
                    <Select value={F.gravidade} label="Gravidade" onChange={e => setF('gravidade', e.target.value)} sx={{ borderRadius: 2, fontSize: '0.78rem', color: textColor }}>
                      <MenuItem value="todos">Todas</MenuItem>
                      <MenuItem value="critico">🔴 Crítico</MenuItem>
                      <MenuItem value="severa">🟠 Severa</MenuItem>
                      <MenuItem value="moderada">🟡 Moderada</MenuItem>
                      <MenuItem value="leve">🟢 Leve</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>
              <Box sx={{ px: 2, py: .8, display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 1 }}>
                <Typography variant="caption" sx={{ textTransform: 'uppercase', letterSpacing: .8, color: textSecondary, fontSize: '0.66rem' }}>Casos</Typography>
                <Chip label={casosF.length} color="primary" size="small" sx={{ height: 17, fontSize: '0.62rem' }} />
              </Box>
            </Box>
            <List dense sx={{ flex: 1, overflow: 'auto', pt: 0, pb: 1 }}>
              {casosF.length === 0
                ? <Box sx={{ p: 3, textAlign: 'center' }}><SearchIcon sx={{ fontSize: 34, color: textSecondary, mb: 1 }} /><Typography variant="body2" sx={{ color: textSecondary }}>Nenhum caso</Typography>{nActiveF > 0 && <Button size="small" onClick={clearF} sx={{ mt: 1, fontSize: '0.72rem' }}>Limpar filtros</Button>}</Box>
                : casosF.sort((a, b) => b.timestamp - a.timestamp).map(caso => {
                    const doencaInfo = DOENCAS[caso.doenca];
                    const cor = dc(caso.doenca);
                    return (
                      <ListItem key={caso.id} disablePadding>
                        <ListItemButton selected={sel?.id === caso.id} onClick={() => goToCase(caso)}
                          sx={{ borderLeft: `3px solid ${cor}`, mx: 1, my: .25, borderRadius: 1.5, '&:hover': { bgcolor: 'rgba(13,27,94,0.08)' }, '&.Mui-selected': { bgcolor: 'rgba(13,27,94,0.12)' }, transition: 'all .15s' }}>
                          <ListItemAvatar>
                            <Avatar sx={{ bgcolor: cor, width: 32, height: 32, fontSize: '0.9rem' }}>{doencaInfo?.icone || '🔍'}</Avatar>
                          </ListItemAvatar>
                          <Box sx={{ minWidth: 0, width: '100%' }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                              <Typography variant="body2" fontWeight={800} noWrap sx={{ fontSize: '0.79rem', flex: 1, mr: .5, color: cor }}>
                                {doencaInfo?.label || caso.doenca}
                              </Typography>
                              <Chip label={caso.gravidade} size="small" sx={{ bgcolor: gc(caso.gravidade), color: 'white', height: 15, fontSize: '0.56rem', flexShrink: 0 }} />
                            </Box>
                            <Typography variant="caption" noWrap sx={{ fontSize: '0.68rem', color: textSecondary }}>{caso.bairro}</Typography>
                            <Box sx={{ display: 'flex', gap: .3, mt: .1 }}>
                              <Chip label={caso.status} size="small" sx={{ bgcolor: sc(caso.status), color: 'white', height: 13, fontSize: '0.54rem' }} />
                              <Typography variant="caption" sx={{ fontSize: '0.63rem', alignSelf: 'center', color: textSecondary }}>{fdt(caso.dataHora).date}</Typography>
                            </Box>
                          </Box>
                        </ListItemButton>
                      </ListItem>
                    );
                  })
              }
            </List>
          </>
        )}
        {sideTab === 1 && <Box sx={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', minHeight: 0 }}><AnalysePanel /></Box>}
        {sideTab === 2 && <Box sx={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', minHeight: 0 }}><AgentesPanel currentUser="" /></Box>}
      </Box>
    );
  };

  // ── MoreMenu ───────────────────────────────────────────────────────────────
  const MoreMenu = () => (
    <Menu anchorEl={moreAnchor} open={Boolean(moreAnchor)} onClose={() => setMore(null)} PaperProps={{ sx: { bgcolor: 'background.paper', border: '1px solid rgba(13,27,94,0.15)', minWidth: 220 } }}>
      <MenuItem onClick={() => { setVM(v => v === 'casos' ? 'agrupado' : 'casos'); setMore(null); }}>{viewMode === 'casos' ? <LocationCityIcon sx={{ mr: 1.5, fontSize: 18 }} /> : <PeopleIcon sx={{ mr: 1.5, fontSize: 18 }} />}<Typography variant="body2">{viewMode === 'casos' ? 'Vista por Bairros' : 'Vista por Casos'}</Typography></MenuItem>
      <MenuItem onClick={() => { setHeatmap(h => !h); setMore(null); }}><LayersIcon sx={{ mr: 1.5, fontSize: 18, color: heatmap ? 'secondary.main' : 'inherit' }} /><Typography variant="body2">{heatmap ? 'Ocultar Heatmap' : 'Mapa de Calor'}</Typography></MenuItem>
      <MenuItem onClick={() => { setLegend(v => !v); setMore(null); }}>{legend ? <VisibilityOffIcon sx={{ mr: 1.5, fontSize: 18 }} /> : <VisibilityIcon sx={{ mr: 1.5, fontSize: 18 }} />}<Typography variant="body2">{legend ? 'Ocultar Legenda' : 'Mostrar Legenda'}</Typography></MenuItem>
      <Divider sx={{ borderColor: 'rgba(13,27,94,0.08)' }} />
      <MenuItem dense><FormControl size="small" fullWidth><Select value={mapType} onChange={e => { setMapType(e.target.value); setMore(null); }} sx={{ '& .MuiOutlinedInput-notchedOutline': { border: 'none' }, fontSize: '0.82rem' }}><MenuItem value="roadmap">🗺 Mapa Padrão</MenuItem><MenuItem value="satellite">🛰 Satélite</MenuItem><MenuItem value="terrain">⛰ Terreno</MenuItem><MenuItem value="hybrid">🌐 Híbrido</MenuItem></Select></FormControl></MenuItem>
      <Divider sx={{ borderColor: 'rgba(13,27,94,0.08)' }} />
      <Collapse in={showMenuTools}>
        <MenuItem onClick={() => { exportCSV(); setMore(null); }}><GetAppIcon sx={{ mr: 1.5, fontSize: 18 }} /><Typography variant="body2">Exportar CSV</Typography></MenuItem>
        <MenuItem onClick={() => { previewPDF(); setMore(null); }} disabled={previewLoading}><PrintIcon sx={{ mr: 1.5, fontSize: 18 }} /><Typography variant="body2">PDF</Typography></MenuItem>
        <MenuItem onClick={() => { share(); setMore(null); }}><ShareIcon sx={{ mr: 1.5, fontSize: 18 }} /><Typography variant="body2">Partilhar</Typography></MenuItem>
      </Collapse>
    </Menu>
  );

  // resto do componente (sidebar resize, return JSX) mantém-se igual ao original
  const SIDEBAR_MIN = 260;
  const SIDEBAR_MAX = 720;
  const SIDEBAR_DEFAULT = isDesk ? 360 : 360;
  const [sidebarWidth, setSidebarWidth] = useState(SIDEBAR_DEFAULT);
  const isResizing = React.useRef(false);
  const startX     = React.useRef(0);
  const startW     = React.useRef(0);

  const onResizeStart = useCallback((e) => {
    e.preventDefault();
    isResizing.current = true;
    startX.current = e.clientX;
    startW.current = sidebarWidth;
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  }, [sidebarWidth]);

  useEffect(() => {
    const onMove = (e) => {
      if (!isResizing.current) return;
      const delta = e.clientX - startX.current;
      const newW  = Math.min(SIDEBAR_MAX, Math.max(SIDEBAR_MIN, startW.current + delta));
      setSidebarWidth(newW);
    };
    const onUp = () => {
      if (!isResizing.current) return;
      isResizing.current = false;
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp); };
  }, []);

  const APP_H    = isMobile ? 56 : 64;
  const BOTTOM_H = isMobile ? 60 : 0;

  return (
    <ThemeProvider theme={sigesTheme}>
      <LocalizationProvider dateAdapter={AdapterDateFns}>
        <Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh', maxHeight: '100vh', bgcolor: 'background.default', overflow: 'hidden' }}>

          <AppBar position="fixed" elevation={0} sx={{ zIndex: 1400 }}>
            <Toolbar sx={{ minHeight: { xs: 56, sm: 64 }, px: { xs: 1, sm: 2 }, gap: .5 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: .6, sm: 1 }, mr: { xs: .5, sm: 1 }, flexShrink: 0 }}>
                <BiotechIcon sx={{ fontSize: { xs: 20, sm: 26 } }} />
                <Box>
                  <Typography fontWeight={800} sx={{ fontSize: { xs: '0.82rem', sm: '1rem' }, lineHeight: 1.1 }}>SIGES</Typography>
                  {!isMobile && <Typography variant="caption" sx={{ fontSize: '0.58rem', display: 'block', lineHeight: 1, opacity: 0.7 }}>Uíge · {stats.doencasActivas} doenças</Typography>}
                </Box>
              </Box>
              {isDesk && (
                <Box sx={{ display: 'flex', gap: .8 }}>
                  <Chip icon={<BiotechIcon sx={{ fontSize: '13px !important' }} />} label={`${stats.doencasActivas} Doenças`} color="primary" variant="outlined" size="small" sx={{ fontSize: '0.68rem', height: 24 }} />
                  <Chip icon={<WarningIcon sx={{ fontSize: '13px !important' }} />} label={`${stats.confirmados} Conf.`} color="error" variant="outlined" size="small" sx={{ fontSize: '0.68rem', height: 24 }} />
                  <Chip icon={<AnalyticsIcon sx={{ fontSize: '13px !important' }} />} label={`${stats.total} Total`} color="info" variant="outlined" size="small" sx={{ fontSize: '0.68rem', height: 24, cursor: 'pointer' }} />
                </Box>
              )}
              {isMobile && (
                <Box sx={{ display: 'flex', gap: .3 }}>
                  <Chip label={`${stats.confirmados}C`} size="small" sx={{ bgcolor: 'rgba(234,67,53,0.2)', color: '#ea4335', fontSize: '0.6rem', height: 20 }} />
                  <Chip label={`${stats.total}T`} size="small" sx={{ bgcolor: 'rgba(13,27,94,0.15)', color: '#0D1B5E', fontSize: '0.6rem', height: 20 }} />
                </Box>
              )}
              <Box sx={{ flexGrow: 1 }} />
              {isDesk && lastUpdate && <Typography variant="caption" sx={{ fontSize: '0.62rem', mr: .5, opacity: 0.6 }}>{format(lastUpdate, 'HH:mm:ss')}</Typography>}
              <Box sx={{ display: 'flex', gap: .3, alignItems: 'center' }}>
                <Tooltip title={isDark ? 'Modo Escuro' : 'Modo Claro'}>
                  <IconButton size="small" color="inherit" onClick={() => setIsDark(v => !v)}
                    sx={{ width: { xs: 36, sm: 42 }, height: { xs: 36, sm: 42 }, bgcolor: 'rgba(255,255,255,0.08)', border: '1.5px solid rgba(255,255,255,0.15)', borderRadius: 2, '&:hover': { bgcolor: 'rgba(255,255,255,0.15)' } }}>
                    {isDark ? <Brightness7Icon sx={{ fontSize: { xs: 18, sm: 20 }, color: '#ffd54f' }} /> : <Brightness4Icon sx={{ fontSize: { xs: 18, sm: 20 } }} />}
                  </IconButton>
                </Tooltip>
                <Tooltip title="Actualizar"><span>
                  <IconButton size="small" color="inherit" onClick={reload} disabled={loading} sx={{ width: { xs: 36, sm: 40 }, height: { xs: 36, sm: 40 } }}>
                    {loading ? <CircularProgress size={16} color="inherit" /> : <RefreshIcon sx={{ fontSize: { xs: 18, sm: 19 } }} />}
                  </IconButton>
                </span></Tooltip>
                {!isMobile && <Tooltip title="Filtros e Lista"><IconButton size="small" onClick={() => setSidebar(v => !v)} sx={{ bgcolor: sidebar ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.07)', color: 'inherit', borderRadius: 1.5 }}><Badge badgeContent={nActiveF || undefined} color="warning" variant="dot"><FilterIcon sx={{ fontSize: 18 }} /></Badge></IconButton></Tooltip>}
                {isDesk && (
                  <>
                    <Tooltip title="Exportar CSV"><IconButton size="small" color="inherit" onClick={exportCSV}><GetAppIcon sx={{ fontSize: 18 }} /></IconButton></Tooltip>
                    <Tooltip title="PDF"><span><IconButton size="small" color="inherit" onClick={previewPDF} disabled={previewLoading}>{previewLoading ? <CircularProgress size={15} color="inherit" /> : <PrintIcon sx={{ fontSize: 18 }} />}</IconButton></span></Tooltip>
                    <Tooltip title="Partilhar"><IconButton size="small" color="inherit" onClick={share}><ShareIcon sx={{ fontSize: 18 }} /></IconButton></Tooltip>
                  </>
                )}
                <IconButton size="small" color="inherit" onClick={e => setMore(e.currentTarget)} sx={{ width: { xs: 36, sm: 40 }, height: { xs: 36, sm: 40 } }}><MoreVertIcon sx={{ fontSize: { xs: 19, sm: 21 } }} /></IconButton>
                <MoreMenu />
              </Box>
            </Toolbar>
          </AppBar>
          <Box sx={{ height: APP_H, flexShrink: 0 }} />

          <Box sx={{ display: 'flex', flex: 1, overflow: 'hidden', minHeight: 0, height: 0 }}>
            {isDesk && sidebar && (
              <Paper elevation={0} sx={{ width: sidebarWidth, flexShrink: 0, minWidth: SIDEBAR_MIN, maxWidth: SIDEBAR_MAX, bgcolor: 'background.paper', display: 'flex', flexDirection: 'row', position: 'relative' }}>
                <Box sx={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', borderRight: '1px solid rgba(13,27,94,0.1)' }}>
                  <SidePanel />
                </Box>
                <Box onMouseDown={onResizeStart} title="Arrastar para redimensionar"
                  sx={{ width: 8, flexShrink: 0, cursor: 'col-resize', position: 'relative', zIndex: 10, bgcolor: 'transparent', transition: 'background .15s', '&:hover': { bgcolor: 'rgba(13,27,94,0.15)' }, '&:hover .drag-line': { opacity: 1, bgcolor: '#0D1B5E' }, '&:active': { bgcolor: 'rgba(13,27,94,0.25)' } }}>
                  <Box className="drag-line" sx={{ position: 'absolute', left: '50%', top: 0, bottom: 0, width: 2, transform: 'translateX(-50%)', bgcolor: 'rgba(13,27,94,0.2)', opacity: 0.6, transition: 'opacity .15s, background .15s' }} />
                  <Box sx={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', display: 'flex', flexDirection: 'column', gap: '4px', alignItems: 'center', pointerEvents: 'none' }}>
                    {[0,1,2,3,4].map(i => (<Box key={i} sx={{ width: 3, height: 3, borderRadius: '50%', bgcolor: 'rgba(13,27,94,0.4)' }} />))}
                  </Box>
                </Box>
              </Paper>
            )}
            {isTablet && (
              <SwipeableDrawer anchor="left" open={sidebar} onOpen={() => setSidebar(true)} onClose={() => setSidebar(false)} PaperProps={{ sx: { width: '85vw', maxWidth: 400, bgcolor: 'background.paper' } }}>
                <SidePanel />
              </SwipeableDrawer>
            )}

            {isMobile ? (
              <Box sx={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                <Box sx={{ flex: 1, minHeight: 0, position: 'relative', overflow: 'hidden' }}>
                  <Box sx={{ position: 'absolute', inset: 0, display: mobileTab === 0 ? 'flex' : 'none', flexDirection: 'column', overflow: 'hidden' }}>
                    {loading && <LinearProgress sx={{ position: 'absolute', top: 0, left: 0, right: 0, zIndex: 20 }} color="error" />}
                    <LoadScript googleMapsApiKey={MAPS_KEY} libraries={MAPS_LIBS}
                      loadingElement={<Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1, bgcolor: 'background.default', flexDirection: 'column', gap: 2 }}><CircularProgress color="error" /><Typography variant="caption">A carregar mapa do Uíge…</Typography></Box>}>
                      <MemoizedMap center={center} zoom={zoom} mapType={mapType} viewMode={viewMode} showHeatmap={heatmap} grupos={gruposF} casos={casosF} infoId={infoId} onCase={goToCase} onGroup={goToGroup} onClose={() => setInfoId(null)} />
                    </LoadScript>
                    <Box sx={{ position: 'absolute', top: 10, left: 10, bgcolor: 'background.paper', borderRadius: 20, px: 1.5, py: .5, zIndex: 10, boxShadow: '0 1px 6px rgba(0,0,0,0.2)', display: 'flex', alignItems: 'center', gap: .7 }}>
                      <BiotechIcon sx={{ fontSize: 13, color: 'primary.main' }} />
                      <Typography sx={{ fontSize: '0.7rem', fontWeight: 700 }}>{casosF.length} casos · {stats.doencasActivas} doenças</Typography>
                    </Box>
                    <Box sx={{ position: 'absolute', top: 10, right: 10, zIndex: 10, display: 'flex', flexDirection: 'column', gap: .8 }}>
                      <IconButton onClick={() => setFilterOpen(true)} size="small" sx={{ bgcolor: 'background.paper', width: 40, height: 40, boxShadow: '0 2px 8px rgba(0,0,0,0.22)', borderRadius: 2 }}><Badge badgeContent={nActiveF || undefined} color="error" variant="dot"><FilterIcon sx={{ fontSize: 18 }} /></Badge></IconButton>
                      <IconButton onClick={() => setHeatmap(v => !v)} size="small" sx={{ bgcolor: heatmap ? '#0D1B5E' : 'background.paper', color: heatmap ? 'white' : 'inherit', width: 40, height: 40, boxShadow: '0 2px 8px rgba(0,0,0,0.22)', borderRadius: 2 }}><LayersIcon sx={{ fontSize: 18 }} /></IconButton>
                    </Box>
                  </Box>
                  <Box sx={{ position: 'absolute', inset: 0, display: mobileTab === 1 ? 'flex' : 'none', flexDirection: 'column', overflow: 'hidden', bgcolor: 'background.paper' }}>
                    <DoencaSelector doencaActiva={doencaActiva} setDoencaActiva={setDoencaActiva} contagens={contagensPorDoenca} />
                    <CaseList />
                  </Box>
                  <Box sx={{ position: 'absolute', inset: 0, display: mobileTab === 2 ? 'flex' : 'none', flexDirection: 'column', overflow: 'hidden', bgcolor: 'background.paper' }}>
                    <AnalysePanel />
                  </Box>
                  <Box sx={{ position: 'absolute', inset: 0, display: mobileTab === 3 ? 'flex' : 'none', flexDirection: 'column', overflow: 'hidden', bgcolor: 'background.paper' }}>
                    <AgentesPanel currentUser="" />
                  </Box>
                </Box>
                <BottomNavigation value={mobileTab} onChange={(_, v) => setMobileTab(v)} showLabels
                  sx={{ height: `calc(${BOTTOM_H}px + env(safe-area-inset-bottom, 0px))`, minHeight: `calc(${BOTTOM_H}px + env(safe-area-inset-bottom, 0px))`, flexShrink: 0, flexGrow: 0, width: '100%', zIndex: 1200, boxShadow: '0 -2px 16px rgba(0,0,0,0.45)', paddingBottom: 'env(safe-area-inset-bottom, 0px)', boxSizing: 'content-box' }}>
                  <BottomNavigationAction label="Mapa" icon={<Badge badgeContent={nActiveF || undefined} color="warning" variant="dot"><MapIcon /></Badge>} />
                  <BottomNavigationAction label="Doenças" icon={<Badge badgeContent={casosF.length || undefined} color="primary" max={999} sx={{ '& .MuiBadge-badge': { fontSize: '0.5rem', height: 14, minWidth: 14, top: 2, right: -2 } }}><BiotechIcon /></Badge>} />
                  <BottomNavigationAction label="Análise" icon={<DashboardIcon />} />
                  <BottomNavigationAction label="Agentes" icon={<PeopleIcon />} sx={{ '&.Mui-selected': { color: AG_PURPLE } }} />
                </BottomNavigation>
              </Box>
            ) : (
              <Box sx={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
                <Box sx={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
                  {loading && <LinearProgress sx={{ position: 'absolute', top: 0, left: 0, right: 0, zIndex: 20 }} color="error" />}
                  <LoadScript googleMapsApiKey={MAPS_KEY} libraries={MAPS_LIBS}
                    loadingElement={<Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', bgcolor: 'background.default', flexDirection: 'column', gap: 2 }}><CircularProgress color="error" /><Typography variant="caption">A carregar mapa do Uíge…</Typography></Box>}>
                    <MemoizedMap center={center} zoom={zoom} mapType={mapType} viewMode={viewMode} showHeatmap={heatmap} grupos={gruposF} casos={casosF} infoId={infoId} onCase={goToCase} onGroup={goToGroup} onClose={() => setInfoId(null)} />
                  </LoadScript>
                  <Box sx={{ position: 'absolute', top: 10, left: isDesk && sidebar ? sidebarWidth + 8 : 10, transition: 'left .05s', bgcolor: 'background.paper', borderRadius: 20, px: 1.5, py: .5, zIndex: 10, boxShadow: '0 1px 6px rgba(0,0,0,0.2)', display: 'flex', alignItems: 'center', gap: .7 }}>
                    <BiotechIcon sx={{ fontSize: 13, color: 'primary.main' }} />
                    <Typography sx={{ fontSize: '0.7rem', fontWeight: 700 }}>
                      {casosF.length} casos · {doencaActiva === 'todas' ? `${stats.doencasActivas} doenças` : DOENCAS[doencaActiva]?.label}
                      {nActiveF > 0 && ` · ${nActiveF} filtro${nActiveF > 1 ? 's' : ''}`}
                    </Typography>
                  </Box>
                  {legend && (
                    <Card elevation={3} sx={{ position: 'absolute', bottom: 24, right: 14, bgcolor: 'background.paper', borderRadius: 2, p: 1.5, minWidth: 160, zIndex: 10, boxShadow: '0 2px 8px rgba(0,0,0,0.18)', border: '1px solid rgba(0,0,0,0.07)' }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: .7 }}>
                        <Typography sx={{ fontWeight: 700, fontSize: '0.66rem', textTransform: 'uppercase', letterSpacing: .4 }}>Legenda</Typography>
                        <IconButton size="small" onClick={() => setLegend(false)} sx={{ p: .2 }}><CloseIcon sx={{ fontSize: 12 }} /></IconButton>
                      </Box>
                      {[{ l: 'Confirmado', c: '#ea4335', i: '!' }, { l: 'Suspeito', c: '#fbbc05', i: '?' }, { l: 'Pendente', c: '#4285f4', i: '·' }, { l: 'Descartado', c: '#34a853', i: '✓' }].map(({ l, c, i }) => (
                        <Box key={l} sx={{ display: 'flex', alignItems: 'center', gap: .7, mb: .45 }}>
                          <Box component="img" src={buildPin(c, i, 18)} sx={{ width: 15, height: 21, flexShrink: 0 }} alt="" />
                          <Typography sx={{ fontSize: '0.71rem', fontWeight: 500 }}>{l}</Typography>
                        </Box>
                      ))}
                      <Divider sx={{ my: .7 }} />
                      <Typography sx={{ fontWeight: 700, fontSize: '0.62rem', textTransform: 'uppercase', mb: .4 }}>Doenças activas</Typography>
                      {Object.entries(contagensPorDoenca).slice(0, 5).map(([d, n]) => (
                        <Box key={d} sx={{ display: 'flex', alignItems: 'center', gap: .5, mb: .3 }}>
                          <Typography sx={{ fontSize: '0.8rem' }}>{DOENCAS[d]?.icone}</Typography>
                          <Typography sx={{ fontSize: '0.62rem', color: DOENCAS[d]?.cor || 'text.primary', fontWeight: 700 }}>{DOENCAS[d]?.label}: {n}</Typography>
                        </Box>
                      ))}
                    </Card>
                  )}
                  <Box sx={{ position: 'absolute', bottom: 24, right: legend ? 178 : 14, transition: 'right .25s', display: 'flex', flexDirection: 'column', zIndex: 10, boxShadow: '0 2px 8px rgba(0,0,0,0.22)', borderRadius: 1.5, overflow: 'hidden' }}>
                    <IconButton onClick={() => setZoom(p => Math.min(p + 1, 21))} size="small" sx={{ bgcolor: 'background.paper', borderRadius: 0, width: 36, height: 36, borderBottom: '1px solid rgba(0,0,0,0.1)', '&:hover': { bgcolor: 'background.paper' } }}><ZoomInIcon sx={{ fontSize: 19 }} /></IconButton>
                    <IconButton onClick={() => setZoom(p => Math.max(p - 1, 1))} size="small" sx={{ bgcolor: 'background.paper', borderRadius: 0, width: 36, height: 36, '&:hover': { bgcolor: 'background.paper' } }}><ZoomOutIcon sx={{ fontSize: 19 }} /></IconButton>
                  </Box>
                  <Tooltip title="Centrar em todos os casos">
                    <IconButton onClick={() => { const { center: nc, zoom: nz } = calculateBounds(casosF.length > 0 ? casosF : todosCasos); setCenter(nc); setZoom(nz); }} sx={{ position: 'absolute', bottom: 68, right: legend ? 178 : 14, transition: 'right .25s', zIndex: 10, bgcolor: 'background.paper', width: 36, height: 36, boxShadow: '0 2px 8px rgba(0,0,0,0.22)', borderRadius: 1.5, '&:hover': { bgcolor: 'background.paper' } }}>
                      <MyLocationIcon sx={{ fontSize: 18 }} />
                    </IconButton>
                  </Tooltip>
                </Box>
              </Box>
            )}
          </Box>

          <SwipeableDrawer anchor="bottom" open={filterOpen} onOpen={() => setFilterOpen(true)} onClose={() => setFilterOpen(false)} PaperProps={{ sx: { borderTopLeftRadius: 20, borderTopRightRadius: 20, bgcolor: 'background.paper', maxHeight: '88vh' } }}>
            <Box sx={{ display: 'flex', justifyContent: 'center', pt: 1.2, pb: .5 }}><Box sx={{ width: 40, height: 4, borderRadius: 2, bgcolor: 'rgba(255,255,255,0.2)' }} /></Box>
            <Box sx={{ height: 'calc(88vh - 24px)' }}><FilterPanel /></Box>
          </SwipeableDrawer>

          <Drawer anchor={isMobile ? 'bottom' : 'right'} open={detailOpen} onClose={() => setDetail(false)} sx={{ zIndex: 1500 }}
            PaperProps={{ sx: { width: isMobile ? '100%' : 400, height: isMobile ? '88vh' : `calc(100vh - ${APP_H}px)`, mt: isMobile ? 0 : `${APP_H}px`, borderTopLeftRadius: isMobile ? 20 : 0, borderTopRightRadius: isMobile ? 20 : 0, bgcolor: 'background.paper', borderLeft: '1px solid rgba(13,27,94,0.12)', overflow: 'hidden', position: 'relative' } }}>
            {sel && (
              <Box sx={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', pt: isMobile ? '20px' : 0 }}>
                <Box sx={{ flexShrink: 0, px: 2.5, pt: 2, pb: 1.8, background: `linear-gradient(135deg, ${dc(sel.doenca)}18 0%, transparent 60%)`, borderBottom: `1px solid ${dc(sel.doenca)}25` }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Box sx={{ width: 38, height: 38, borderRadius: 2, bgcolor: `${dc(sel.doenca)}22`, border: `1.5px solid ${dc(sel.doenca)}55`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.3rem', flexShrink: 0 }}>
                        {DOENCAS[sel.doenca]?.icone || (sel.status === 'agrupado' ? '📊' : '🔍')}
                      </Box>
                      <Box>
                        <Typography sx={{ fontSize: '0.65rem', color: dc(sel.doenca), fontWeight: 700, textTransform: 'uppercase', letterSpacing: .8, lineHeight: 1 }}>
                          {sel.status === 'agrupado' ? 'Agrupamento' : 'Doença detectada'}
                        </Typography>
                        <Typography sx={{ fontSize: '0.88rem', fontWeight: 800, lineHeight: 1.3 }}>
                          {DOENCAS[sel.doenca]?.label || sel.doenca || 'Doença'}
                        </Typography>
                      </Box>
                    </Box>
                    <IconButton size="small" onClick={() => setDetail(false)} sx={{ borderRadius: 1.5 }}><CloseIcon sx={{ fontSize: 18 }} /></IconButton>
                  </Box>
                  <Typography sx={{ fontSize: '1.05rem', fontWeight: 800, lineHeight: 1.3, mb: 1.2 }}>
                    {sel.status === 'agrupado' ? '📊 ' : '📍 '}{sel.bairro || 'Sem bairro'}
                  </Typography>
                  {sel.status !== 'agrupado' && (
                    <Box sx={{ display: 'flex', gap: .8, flexWrap: 'wrap' }}>
                      {[{ label: sel.status, bg: sc(sel.status) }, { label: sel.gravidade, bg: gc(sel.gravidade) }].map(({ label, bg }) => (
                        <Box key={label} sx={{ px: 1.4, py: .4, borderRadius: 20, bgcolor: bg, color: '#fff', fontWeight: 700, fontSize: '0.68rem', textTransform: 'capitalize', boxShadow: `0 2px 8px ${bg}55` }}>{label}</Box>
                      ))}
                    </Box>
                  )}
                </Box>
                <Box sx={{ flex: 1, overflowY: 'auto', overflowX: 'hidden', px: 2, py: 1.5, '&::-webkit-scrollbar': { width: 4 }, '&::-webkit-scrollbar-track': { bgcolor: 'transparent' }, '&::-webkit-scrollbar-thumb': { bgcolor: 'rgba(13,27,94,0.2)', borderRadius: 2 } }}>
                  {sel.status === 'agrupado' ? (
                    <>
                      <Grid container spacing={1} sx={{ mb: 2 }}>
                        {[{ l: 'Total', v: sel._g?.casos.length, c: '#0D1B5E' }, { l: 'Confirmados', v: sel._g?.confirmados, c: '#ea4335' }, { l: 'Suspeitos', v: sel._g?.suspeitos, c: '#fbbc05' }, { l: 'Pendentes', v: sel._g?.pendentes, c: '#4285f4' }].map(({ l, v, c }) => (
                          <Grid item xs={6} key={l}>
                            <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: `${c}10`, border: `1px solid ${c}25`, textAlign: 'center' }}>
                              <Typography sx={{ fontWeight: 800, fontSize: '1.4rem', color: c, lineHeight: 1 }}>{v || 0}</Typography>
                              <Typography sx={{ fontSize: '0.62rem', opacity: 0.6, mt: .3 }}>{l}</Typography>
                            </Box>
                          </Grid>
                        ))}
                      </Grid>
                      <List dense sx={{ p: 0 }}>
                        {sel._g?.casos.slice(0, 10).map(c => (
                          <ListItemButton key={c.id} onClick={() => { goToCase(c); if (isMobile) setMobileTab(0); }}
                            sx={{ borderLeft: `3px solid ${dc(c.doenca)}`, mb: .4, borderRadius: '0 8px 8px 0', '&:hover': { bgcolor: 'rgba(13,27,94,0.06)' } }}>
                            <Box sx={{ width: '100%' }}>
                              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: .6 }}>
                                  <Typography sx={{ fontSize: '0.9rem' }}>{DOENCAS[c.doenca]?.icone || '🔍'}</Typography>
                                  <Typography sx={{ fontSize: '0.74rem', fontWeight: 700, color: dc(c.doenca) }}>{DOENCAS[c.doenca]?.label || c.doenca}</Typography>
                                </Box>
                                <Box sx={{ px: 1, py: .2, borderRadius: 10, bgcolor: gc(c.gravidade), fontSize: '0.58rem', color: '#fff', fontWeight: 700 }}>{c.gravidade}</Box>
                              </Box>
                              <Typography sx={{ fontSize: '0.65rem', opacity: 0.5 }}>{fdt(c.dataHora).date} · {c.agente}</Typography>
                            </Box>
                          </ListItemButton>
                        ))}
                        {(sel._g?.casos.length || 0) > 10 && <Typography sx={{ pl: 1.5, fontSize: '0.66rem', opacity: 0.4 }}>+ {sel._g.casos.length - 10} mais…</Typography>}
                      </List>
                    </>
                  ) : (
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.2 }}>
                      {[
                        { title: '👤 Identificação', fields: [{ l: 'ID', v: sel.id, mono: true }, { l: 'Agente', v: sel.agente }, { l: 'Dispositivo', v: sel.dispositivo }] },
                        { title: '📍 Localização', fields: [{ l: 'Bairro', v: sel.bairro }, { l: 'Latitude', v: sel.coordenadas?.lat?.toFixed(6) }, { l: 'Longitude', v: sel.coordenadas?.lng?.toFixed(6) }, { l: 'Precisão GPS', v: `${sel.coordenadas?.precisao?.toFixed(0) || '—'} m` }] },
                        { title: '🕐 Temporal', fields: [{ l: 'Data', v: fdt(sel.dataHora).date }, { l: 'Hora', v: fdt(sel.dataHora).time }, { l: 'Registo', v: sel.timestamp ? new Date(sel.timestamp).toLocaleString('pt-AO', { timeZone: 'Africa/Luanda' }) : '—' }] },
                      ].map(({ title, fields }) => (
                        <Box key={title} sx={{ borderRadius: 2, bgcolor: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', overflow: 'hidden' }}>
                          <Box sx={{ px: 1.5, py: 1, bgcolor: 'rgba(255,255,255,0.06)', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                            <Typography sx={{ fontSize: '0.68rem', fontWeight: 700, letterSpacing: .5 }}>{title}</Typography>
                          </Box>
                          <Box sx={{ px: 1.5, py: 1, display: 'flex', flexDirection: 'column', gap: .8 }}>
                            {fields.map(({ l, v, mono }) => (
                              <Box key={l} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1 }}>
                                <Typography sx={{ fontSize: '0.68rem', opacity: 0.5, flexShrink: 0, pt: .1 }}>{l}</Typography>
                                {mono
                                  ? <Box sx={{ bgcolor: 'rgba(255,255,255,0.08)', px: .8, py: .2, borderRadius: 1, fontFamily: 'monospace', fontSize: '0.64rem', wordBreak: 'break-all', textAlign: 'right' }}>{v || '—'}</Box>
                                  : <Typography sx={{ fontSize: '0.76rem', fontWeight: 600, textAlign: 'right', wordBreak: 'break-word' }}>{v || '—'}</Typography>
                                }
                              </Box>
                            ))}
                          </Box>
                        </Box>
                      ))}
                      {sel.notas && (
                        <Box sx={{ borderRadius: 2, border: '1px solid rgba(255,255,255,0.08)', borderLeft: '3px solid #cc0000', overflow: 'hidden' }}>
                          <Box sx={{ px: 1.5, py: 1, bgcolor: 'rgba(255,255,255,0.06)', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                            <Typography sx={{ fontSize: '0.68rem', fontWeight: 700, letterSpacing: .5 }}>📝 Notas</Typography>
                          </Box>
                          <Box sx={{ px: 1.5, py: 1 }}>
                            <Typography sx={{ fontSize: '0.78rem', lineHeight: 1.6, opacity: 0.75 }}>{sel.notas}</Typography>
                          </Box>
                        </Box>
                      )}
                    </Box>
                  )}
                </Box>
                <Box sx={{ flexShrink: 0, px: 2, py: 1.5, bgcolor: 'background.paper', borderTop: '1px solid rgba(255,255,255,0.08)', display: 'flex', gap: 1 }}>
                  <Button variant="contained" color="primary" size="small" fullWidth startIcon={<VisibilityIcon sx={{ fontSize: 14 }} />}
                    onClick={() => { setCenter(sel.coordenadas); setZoom(17); setDetail(false); if (isMobile) setMobileTab(0); }}
                    sx={{ borderRadius: 2, fontWeight: 700, fontSize: '0.72rem', py: 1 }}>Mapa</Button>
                  {sel.status !== 'agrupado' && (
                    <>
                      <Button variant="outlined" size="small" fullWidth startIcon={<PhoneIcon sx={{ fontSize: 14 }} />}
                        onClick={() => addN(`Contactando ${sel.agente}…`, 'info')}
                        sx={{ borderRadius: 2, fontWeight: 700, fontSize: '0.72rem', py: 1 }}>Contactar</Button>
                      <Button variant="outlined" size="small" fullWidth startIcon={<AlertIcon sx={{ fontSize: 14 }} />}
                        onClick={() => addN(`Alerta criado — caso ${sel.id}`, 'warning')}
                        sx={{ borderRadius: 2, fontWeight: 700, fontSize: '0.72rem', py: 1, borderColor: '#f57c00', color: '#f57c00' }}>Alerta</Button>
                    </>
                  )}
                </Box>
              </Box>
            )}
          </Drawer>

          <Dialog open={Boolean(dateDlg)} onClose={() => setDateDlg(null)} PaperProps={{ sx: { borderRadius: 3, bgcolor: 'background.paper', minWidth: { xs: 290, sm: 340 } } }}>
            <DialogTitle sx={{ fontSize: '0.95rem', fontWeight: 700 }}>{dateDlg === 'from' ? '📅 Data de início' : '📅 Data de fim'}</DialogTitle>
            <DialogContent>
              <DatePicker label={dateDlg === 'from' ? 'De' : 'Até'} value={dateDlg === 'from' ? F.dateFrom : F.dateTo} onChange={v => setF(dateDlg === 'from' ? 'dateFrom' : 'dateTo', v)} slotProps={{ textField: { fullWidth: true, sx: { mt: 1 } } }} />
            </DialogContent>
            <DialogActions>
              <Button onClick={() => { setF(dateDlg === 'from' ? 'dateFrom' : 'dateTo', null); setDateDlg(null); }} color="warning">Limpar</Button>
              <Button onClick={() => setDateDlg(null)} variant="contained">Aplicar</Button>
            </DialogActions>
          </Dialog>

          <Dialog open={previewOpen} onClose={closePDFPreview} maxWidth={false} fullScreen={isMobile}
            PaperProps={{ sx: { width: isMobile ? '100%' : '92vw', height: isMobile ? '100%' : '94vh', maxWidth: 'none', bgcolor: 'background.paper', borderRadius: isMobile ? 0 : 3, display: 'flex', flexDirection: 'column', overflow: 'hidden' } }}>
            <Box sx={{ px: { xs: 1.5, sm: 2.5 }, py: 1.5, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.4 }}>
                <Avatar sx={{ bgcolor: 'rgba(13,27,94,0.15)', width: 36, height: 36 }}><PrintIcon sx={{ fontSize: 18 }} /></Avatar>
                <Box>
                  <Typography fontWeight={800} sx={{ fontSize: { xs: '0.85rem', sm: '0.95rem' }, lineHeight: 1.15 }}>Relatório SIGES — Uíge</Typography>
                  <Typography variant="caption" sx={{ fontSize: '0.67rem', opacity: 0.6 }}>{casosF.length} casos · {format(new Date(), 'dd/MM/yyyy HH:mm')}</Typography>
                </Box>
              </Box>
              <Box sx={{ display: 'flex', gap: { xs: .5, sm: 1 }, alignItems: 'center', flexShrink: 0 }}>
                <Button variant="contained" color="primary" size={isMobile ? 'small' : 'medium'} startIcon={<GetAppIcon sx={{ fontSize: { xs: 15, sm: 17 } }} />} onClick={downloadFromPreview} sx={{ borderRadius: 2, fontSize: { xs: '0.72rem', sm: '0.78rem' }, fontWeight: 700 }}>Baixar PDF</Button>
                <IconButton size="small" onClick={closePDFPreview} sx={{ bgcolor: 'rgba(255,255,255,0.06)', borderRadius: 1.5 }}><CloseIcon sx={{ fontSize: { xs: 16, sm: 17 } }} /></IconButton>
              </Box>
            </Box>
            <Box sx={{ flex: 1, overflow: 'hidden', position: 'relative' }}>
              {previewLoading || !previewUrl
                ? <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', flexDirection: 'column', gap: 2.5 }}><CircularProgress color="primary" size={52} thickness={3} /><Typography sx={{ fontSize: '0.88rem', fontWeight: 600 }}>A gerar relatório epidemiológico…</Typography></Box>
                : <iframe src={previewUrl} style={{ width: '100%', height: '100%', border: 'none', display: 'block' }} title="PDF Preview" />
              }
            </Box>
          </Dialog>

          <Snackbar open={showNotif} autoHideDuration={4000} onClose={() => setShowN(false)} anchorOrigin={{ vertical: 'bottom', horizontal: isMobile ? 'center' : 'right' }} sx={{ mb: { xs: isMobile ? 8 : 2, sm: 2 } }}>
            <Alert severity={notifs.at(-1)?.sev || 'info'} onClose={() => setShowN(false)} sx={{ borderRadius: 2, minWidth: 220 }} variant="filled">{notifs.at(-1)?.msg || ''}</Alert>
          </Snackbar>

        </Box>
      </LocalizationProvider>
    </ThemeProvider>
  );
}