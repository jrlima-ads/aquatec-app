import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TouchableOpacity, 
  ScrollView, 
  SafeAreaView, 
  ActivityIndicator 
} from 'react-native';
import { 
  Waves, Fish, Leaf, Sprout, ArrowLeft, Settings, Database, Activity, 
  CheckCircle, TrendingUp, UploadCloud, ChevronRight, Lightbulb, Info, 
  RefreshCw, Terminal, AlertTriangle
} from 'lucide-react-native';

export default function App() {
  // CONFIGURAÇÃO DOS ESTADOS DO SIMULADOR E APP
  const [isSplashVisible, setIsSplashVisible] = useState(true);
  const [currentScreen, setCurrentScreen] = useState('menu'); // 'menu', 'leitura', 'historico', 'ambiente'
  const [selectedEnv, setSelectedEnv] = useState('Piscicultura');
  const [ph, setPh] = useState(null);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);
  
  // HISTÓRICO LOCAL SIMULADO
  const [history, setHistory] = useState([
    { ph: '7.20', status: 'Água excelente para a saúde dos peixes.', env: 'Piscicultura', time: '18:42', date: 'Hoje' },
    { ph: '6.95', status: 'Equilíbrio perfeito entre plantas e peixes.', env: 'Aquaponia', time: '15:10', date: 'Ontem' },
    { ph: '5.85', status: 'Plantas absorvendo nutrientes perfeitamente.', env: 'Hidroponia', time: '11:05', date: 'Ontem' }
  ]);

  // LOG DE REQUISIÇÕES HTTP
  const [httpLogs, setHttpLogs] = useState([
    { type: 'SYSTEM', message: 'Aquatec OS v2.1 carregado com sucesso.', timestamp: '19:50:02' }
  ]);

  // EFEITO DE TEMPO DA SPLASH SCREEN (4 Segundos)
  useEffect(() => {
    if (isSplashVisible) {
      addLog('SYSTEM', 'Inicializando módulos de telemetria IoT...');
      const timer = setTimeout(() => {
        setIsSplashVisible(false);
        addLog('SYSTEM', 'Splash screen concluída. Menu principal ativo.');
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [isSplashVisible]);

  // ADICIONADOR DE LOGS DE SISTEMA
  const addLog = (type, message) => {
    const time = new Date().toLocaleTimeString();
    setHttpLogs(prev => [{ type, message, timestamp: time }, ...prev].slice(0, 6));
  };

  // TOAST NOTIFICATION CUSTOMIZADA
  const showToast = (message) => {
    setToastMessage(message);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const capturarAnalise = () => {
    setLoading(true);
    setPh(null);
    setStatus('');
    addLog('GET_REQ', 'Efetuando requisição GET para o ESP32 (http://192.168.1.150/ph)...');
//
    setTimeout(() => {
      let valorSimulado;
      if (selectedEnv === 'Piscicultura') {
        valorSimulado = (Math.random() * (9.0 - 5.5) + 5.5).toFixed(2);
      } else if (selectedEnv === 'Aquaponia') {
        valorSimulado = (Math.random() * (8.0 - 5.8) + 5.8).toFixed(2);
      } else {
        valorSimulado = (Math.random() * (7.5 - 5.0) + 5.0).toFixed(2);
      }

      setPh(valorSimulado);
      analiserResultado(parseFloat(valorSimulado));
      setLoading(false);
      addLog('GET_RES', `Dados capturados do ESP32! Voltagem: ${(valorSimulado * 0.41).toFixed(2)}V | pH: ${valorSimulado}`);
    }, 2000);
  };

  const analiserResultado = (valor) => {
    if (selectedEnv === 'Piscicultura') {
      if (valor >= 6.5 && valor <= 8.5) {
        setStatus('Ideal: Água excelente para a saúde dos peixes.');
      } else if (valor < 6.5) {
        setStatus('Alerta Crítico: Água ácida! Risco iminente de acidose nos alevinos.');
      } else {
        setStatus('Alerta Crítico: Água muito alcalina! Aumenta severamente a toxidade da amônia.');
      }
    } else if (selectedEnv === 'Aquaponia') {
      if (valor >= 6.8 && valor <= 7.2) {
        setStatus('Excelente: Equilíbrio perfeito entre microrganismos, plantas e peixes.');
      } else {
        setStatus('Descompensado: Ajuste o pH para reativar as bactérias nitrificantes.');
      }
    } else {
      if (valor >= 5.5 && valor <= 6.5) {
        setStatus('Nutrição Máxima: Plantas absorvendo macro e micronutrientes perfeitamente.');
      } else {
        setStatus('Bloqueio Nutricional: Plantas impossibilitadas de absorver os minerais da solução.');
      }
    }
  };

  const salvarNoSheets = () => {
    if (!ph) return;
    addLog('POST_REQ', 'Transmitindo payload JSON para a API do Google Apps Script...');
    
    setTimeout(() => {
      const novoRegistro = {
        ph,
        status,
        env: selectedEnv,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        date: 'Hoje'
      };
      setHistory([novoRegistro, ...history]);
      addLog('POST_RES', 'Status HTTP 200 OK! Linha persistida com sucesso na planilha.');
      showToast('Sucesso! Dados persistidos no Google Sheets e salvos localmente.');
      setCurrentScreen('menu');
    }, 1500);
  };

  // Se a Splash Screen estiver visível, renderiza APENAS ela para evitar conflito de cliques por trás
  if (isSplashVisible) {
    return (
      <View style={styles.splashContainer}>
        <View style={styles.splashIconCircle}>
          <Waves size={60} color="#22d3ee" />
        </View>
        <Text style={styles.splashTitle}>AQUATEC</Text>
        <Text style={styles.splashSubtitle}>Monitoramento Hídrico Inteligente</Text>
        <View style={{ marginTop: 40, alignItems: 'center' }}>
          <ActivityIndicator size="small" color="#22d3ee" style={{ marginBottom: 10 }} />
          <Text style={{ color: '#64748b', fontSize: 12 }}>Estabelecendo conexões IoT...</Text>
        </View>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      
      {/* TOAST NOTIFICATION CONTAINER */}
      {toastMessage && (
        <View style={styles.toast}>
          <CheckCircle size={16} color="#0f172a" />
          <Text style={styles.toastText}>{toastMessage}</Text>
        </View>
      )}

      {/* HEADER INTERNO DO APP */}
      <View style={styles.header}>
        <TouchableOpacity 
          onPress={() => {
            if (currentScreen !== 'menu') {
              setCurrentScreen('menu');
            } else {
              setIsSplashVisible(true);
            }
          }}
          style={styles.headerButton}
        >
          {currentScreen !== 'menu' ? <ArrowLeft size={18} color="#22d3ee" /> : <RefreshCw size={18} color="#22d3ee" />}
        </TouchableOpacity>
        
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Waves size={16} color="#22d3ee" />
          <Text style={styles.headerTitle}>AQUATEC</Text>
        </View>

        <TouchableOpacity 
          onPress={() => setIsSplashVisible(true)}
          style={styles.headerButton}
        >
          <Settings size={18} color="#94a3b8" />
        </TouchableOpacity>
      </View>

      {/* CONTEÚDO PRINCIPAL ROLÁVEL */}
      <ScrollView style={styles.content}>
        
        {/* TELA: MENU PRINCIPAL */}
        {currentScreen === 'menu' && (
          <View style={{ gap: 16 }}>
            <View style={{ paddingTop: 8 }}>
              <Text style={styles.screenTitle}>Olá, Produtor!</Text>
              <Text style={styles.screenSubtitle}>Qual análise ou verificação faremos agora?</Text>
            </View>

            {/* SELETOR DE AMBIENTE ATIVO */}
            <TouchableOpacity 
              onPress={() => setCurrentScreen('ambiente')}
              style={styles.cardEnv}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <View style={styles.iconContainer}>
                  {selectedEnv === 'Piscicultura' && <Fish size={22} color="#22d3ee" />}
                  {selectedEnv === 'Aquaponia' && <Leaf size={22} color="#34d399" />}
                  {selectedEnv === 'Hidroponia' && <Sprout size={22} color="#c084fc" />}
                </View>
                <View>
                  <Text style={styles.badgeText}>Ambiente Ativo</Text>
                  <Text style={styles.envMainText}>{selectedEnv}</Text>
                </View>
              </View>
              <ChevronRight size={18} color="#94a3b8" />
            </TouchableOpacity>

            {/* CARDS DE OPÇÕES RÁPIDAS */}
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <TouchableOpacity 
                onPress={() => { setPh(null); setCurrentScreen('leitura'); }}
                style={[styles.quickCard, { flex: 1 }]}
              >
                <View style={[styles.miniIcon, { backgroundColor: 'rgba(34,211,238,0.1)' }]}>
                  <Activity size={18} color="#22d3ee" />
                </View>
                <View>
                  <Text style={styles.quickCardTitle}>Nova Coleta</Text>
                  <Text style={styles.quickCardDesc}>Conectar sensor ESP32</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity 
                onPress={() => setCurrentScreen('historico')}
                style={[styles.quickCard, { flex: 1 }]}
              >
                <View style={[styles.miniIcon, { backgroundColor: 'rgba(52,211,153,0.1)' }]}>
                  <Database size={18} color="#34d399" />
                </View>
                <View>
                  <Text style={styles.quickCardTitle}>Histórico</Text>
                  <Text style={styles.quickCardDesc}>Dados em nuvem</Text>
                </View>
              </TouchableOpacity>
            </View>

            {/* DICA DINÂMICA */}
            <View style={styles.tipBox}>
              <Lightbulb color="#fbbf24" size={16} style={{ marginRight: 8, marginTop: 2 }} />
              <Text style={styles.tipText}>
                Lembre-se: O pH ideal para Tilápia fica entre 6.8 e 8.0. Mudanças acima de 1.0 ponto por dia podem causar choque osmótico!
              </Text>
            </View>
          </View>
        )}

        {/* TELA: LEITURA DE pH */}
        {currentScreen === 'leitura' && (
          <View style={{ gap: 16 }}>
            <View>
              <Text style={styles.screenTitle}>Nova Telemetria</Text>
              <Text style={styles.screenSubtitle}>Consumo de dados simulados do ESP32</Text>
            </View>

            <TouchableOpacity 
              onPress={capturarAnalise}
              disabled={loading}
              style={[styles.primaryButton, loading && { backgroundColor: '#1e293b' }]}
            >
              <Activity size={16} color="#020617" style={{ marginRight: 6 }} />
              <Text style={styles.primaryButtonText}>CONSULTAR SENSOR ESP32</Text>
            </TouchableOpacity>

            {loading && (
              <View style={{ paddingVertical: 20, alignItems: 'center', gap: 6 }}>
                <ActivityIndicator size="small" color="#22d3ee" />
                <Text style={{ color: '#22d3ee', fontSize: 12, fontWeight: '700' }}>Solicitando resposta do microcontrolador...</Text>
                <Text style={{ color: '#64748b', fontSize: 10 }}>Aguardando calibração de tensão.</Text>
              </View>
            )}

            {ph && (
              <View style={styles.resultCard}>
                <View style={styles.resultBadge}>
                  <Text style={styles.resultBadgeText}>{selectedEnv}</Text>
                </View>
                
                <View style={{ alignItems: 'center', marginVertical: 10 }}>
                  <Text style={styles.phLabel}>VALOR DO PH</Text>
                  <Text style={styles.phValue}>{ph}</Text>
                  <Text style={styles.phSub}>Índice Potencial Hidrogênico</Text>
                </View>

                <View style={styles.divider} />

                <View style={{ gap: 8 }}>
                  <Text style={styles.diagLabel}>Diagnóstico Geral</Text>
                  <Text style={styles.diagText}>{status}</Text>

                  <View style={styles.infoBox}>
                    <Info size={14} color="#22d3ee" style={{ marginRight: 6, marginTop: 2 }} />
                    <Text style={styles.infoText}>
                      {parseFloat(ph) < 6.5 
                        ? 'Ação Recomendada: Adicione bicarbonato de sódio para elevar o pH de forma segura.'
                        : parseFloat(ph) > 8.5 
                        ? 'Ação Recomendada: Aumente a aeração para baixar a alcalinidade gradualmente.'
                        : 'Recomendação: Os parâmetros estão estáveis. Mantenha a rotina e colete em 12h.'
                      }
                    </Text>
                  </View>
                </View>

                <TouchableOpacity 
                  onPress={salvarNoSheets}
                  style={styles.successButton}
                >
                  <UploadCloud size={16} color="#0f172a" style={{ marginRight: 6 }} />
                  <Text style={styles.successButtonText}>PERSISTIR NO GOOGLE SHEETS</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}

        {/* TELA: HISTÓRICO */}
        {currentScreen === 'historico' && (
          <View style={{ gap: 16 }}>
            <View>
              <Text style={styles.screenTitle}>Banco de Dados</Text>
              <Text style={styles.screenSubtitle}>Histórico persistido e sincronizado em nuvem</Text>
            </View>

            <View style={{ gap: 12 }}>
              {history.map((item, index) => (
                <View key={index} style={styles.historyCard}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                    <View style={styles.historyEnvBadge}>
                      <Text style={styles.historyEnvBadgeText}>{item.env}</Text>
                    </View>
                    <Text style={{ color: '#64748b', fontSize: 10 }}>{item.date} - {item.time}</Text>
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 6 }}>
                    <Text style={styles.historyPh}>pH {item.ph}</Text>
                    <Text style={{ color: '#cbd5e1', fontSize: 11, flex: 1 }}>{item.status}</Text>
                  </View>
                  <View style={[styles.divider, { marginVertical: 6 }]} />
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                    <CheckCircle size={10} color="#34d399" />
                    <Text style={{ color: '#34d399', fontSize: 9, fontWeight: '700' }}>SINCRONIZADO VIA GOOGLE APPS SCRIPT</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* TELA: SELEÇÃO DE AMBIENTE */}
        {currentScreen === 'ambiente' && (
          <View style={{ gap: 16 }}>
            <View>
              <Text style={styles.screenTitle}>Parâmetros Ativos</Text>
              <Text style={styles.screenSubtitle}>Calibração baseada em cada ecossistema</Text>
            </View>

            <View style={{ gap: 12 }}>
              <TouchableOpacity 
                onPress={() => { setSelectedEnv('Piscicultura'); setCurrentScreen('menu'); }}
                style={[styles.envSelectCard, selectedEnv === 'Piscicultura' && styles.envSelectedBlue]}
              >
                <View style={styles.iconContainer}>
                  <Fish size={22} color="#22d3ee" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.envSelectTitle}>Piscicultura (Peixes)</Text>
                  <Text style={styles.envSelectDesc}>Controle de compostos nitrogenados (pH alvo: 6.5 - 8.5).</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity 
                onPress={() => { setSelectedEnv('Aquaponia'); setCurrentScreen('menu'); }}
                style={[styles.envSelectCard, selectedEnv === 'Aquaponia' && styles.envSelectedGreen]}
              >
                <View style={styles.iconContainer}>
                  <Leaf size={22} color="#34d399" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.envSelectTitle}>Aquaponia Integrada</Text>
                  <Text style={styles.envSelectDesc}>Simbiose ideal de bactérias, plantas e peixes (pH alvo: 6.8 - 7.2).</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity 
                onPress={() => { setSelectedEnv('Hidroponia'); setCurrentScreen('menu'); }}
                style={[styles.envSelectCard, selectedEnv === 'Hidroponia' && styles.envSelectedPurple]}
              >
                <View style={styles.iconContainer}>
                  <Sprout size={22} color="#c084fc" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.envSelectTitle}>Hidroponia (Solução)</Text>
                  <Text style={styles.envSelectDesc}>Absorção de quelatos e sais minerais (pH alvo: 5.5 - 6.5).</Text>
                </View>
              </TouchableOpacity>
            </View>
          </View>
        )}

      </ScrollView>

      {/* CONSOLE TERMINAL EMULADO */}
      <View style={styles.terminal}>
        <View style={styles.terminalHeader}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Terminal size={12} color="#22d3ee" />
            <Text style={styles.terminalHeaderText}>MÓDULOS IOT & HTTP CONSOLE</Text>
          </View>
          <View style={styles.terminalStatusDot} />
        </View>

        <ScrollView style={styles.terminalLogs} nestedScrollEnabled={true}>
          {httpLogs.map((log, idx) => (
            <Text key={idx} style={styles.logLine} numberOfLines={1}>
              <Text style={{ color: '#475569' }}>[{log.timestamp}]</Text>{' '}
              <Text style={{ color: log.type.includes('REQ') ? '#fbbf24' : '#34d399' }}>[{log.type}]</Text>{' '}
              <Text style={{ color: '#cbd5e1' }}>{log.message}</Text>
            </Text>
          ))}
        </ScrollView>
      </View>

    </SafeAreaView>
  );
}

// ESTILOS NATIVOS COMPATÍVEIS COM EXPO SNACK
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#020617',
  },
  splashContainer: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#090d16',
    zIndex: 99,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  splashIconCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(6,182,212,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(6,182,212,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  splashTitle: {
    color: '#ffffff',
    fontSize: 32,
    fontWeight: '900',
    letterSpacing: 4,
  },
  splashSubtitle: {
    color: '#64748b',
    fontSize: 11,
    marginTop: 6,
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  header: {
    height: 70,
    backgroundColor: '#1e293b',
    borderBottomWidth: 1,
    borderColor: '#334155',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 10,
  },
  headerButton: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#0f172a',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    color: '#ffffff',
    fontWeight: '900',
    fontSize: 14,
    letterSpacing: 2,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  screenTitle: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: '800',
  },
  screenSubtitle: {
    color: '#94a3b8',
    fontSize: 12,
    marginTop: 2,
  },
  cardEnv: {
    backgroundColor: '#1e293b',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 16,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#0f172a',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: '#94a3b8',
    fontSize: 9,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  envMainText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '800',
  },
  quickCard: {
    backgroundColor: '#1e293b',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 16,
    padding: 14,
    height: 120,
    justifyContent: 'space-between',
  },
  miniIcon: {
    width: 34,
    height: 34,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickCardTitle: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '800',
  },
  quickCardDesc: {
    color: '#94a3b8',
    fontSize: 10,
    marginTop: 2,
  },
  tipBox: {
    backgroundColor: 'rgba(251,191,36,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(251,191,36,0.15)',
    borderRadius: 16,
    padding: 12,
    flexDirection: 'row',
  },
  tipText: {
    color: '#fcd34d',
    fontSize: 10,
    lineHeight: 14,
    flex: 1,
  },
  primaryButton: {
    backgroundColor: '#22d3ee',
    borderRadius: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    color: '#020617',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1,
  },
  resultCard: {
    backgroundColor: '#1e293b',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 24,
    padding: 16,
    position: 'relative',
  },
  resultBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: 'rgba(34,211,238,0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
  },
  resultBadgeText: {
    color: '#22d3ee',
    fontSize: 8,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  phLabel: {
    color: '#94a3b8',
    fontSize: 10,
    fontWeight: '700',
  },
  phValue: {
    color: '#ffffff',
    fontSize: 52,
    fontWeight: '900',
    marginVertical: 2,
  },
  phSub: {
    color: '#64748b',
    fontSize: 10,
  },
  divider: {
    height: 1,
    backgroundColor: '#334155',
    width: '100%',
    marginVertical: 12,
  },
  diagLabel: {
    color: '#94a3b8',
    fontSize: 10,
    fontWeight: '700',
  },
  diagText: {
    color: '#e2e8f0',
    fontSize: 12,
    fontWeight: '600',
  },
  infoBox: {
    backgroundColor: 'rgba(6,182,212,0.03)',
    borderWidth: 1,
    borderColor: 'rgba(6,182,212,0.08)',
    padding: 10,
    borderRadius: 12,
    flexDirection: 'row',
    marginTop: 4,
  },
  infoText: {
    color: '#67e8f9',
    fontSize: 9,
    lineHeight: 13,
    flex: 1,
  },
  successButton: {
    backgroundColor: '#10b981',
    borderRadius: 12,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 14,
  },
  successButtonText: {
    color: '#020617',
    fontSize: 11,
    fontWeight: '900',
  },
  historyCard: {
    backgroundColor: '#1e293b',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 16,
    padding: 12,
  },
  historyEnvBadge: {
    backgroundColor: '#0f172a',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  historyEnvBadgeText: {
    color: '#22d3ee',
    fontSize: 8,
    fontWeight: '700',
  },
  historyPh: {
    color: '#ffffff',
    fontSize: 22,
    fontWeight: '900',
  },
  envSelectCard: {
    backgroundColor: '#1e293b',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 16,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  envSelectTitle: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
  envSelectDesc: {
    color: '#94a3b8',
    fontSize: 10,
    marginTop: 2,
    lineHeight: 13,
  },
  envSelectedBlue: { borderColor: '#22d3ee', backgroundColor: 'rgba(34,211,238,0.05)' },
  envSelectedGreen: { borderColor: '#34d399', backgroundColor: 'rgba(52,211,153,0.05)' },
  envSelectedPurple: { borderColor: '#c084fc', backgroundColor: 'rgba(192,132,252,0.05)' },
  terminal: {
    backgroundColor: '#040711',
    borderTopWidth: 1,
    borderColor: '#1e293b',
    padding: 12,
    height: 130,
  },
  terminalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderColor: '#0f172a',
    paddingBottom: 6,
    marginBottom: 6,
  },
  terminalHeaderText: {
    color: '#64748b',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1,
  },
  terminalStatusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10b981',
  },
  terminalLogs: {
    flex: 1,
  },
  logLine: {
    fontFamily: 'monospace',
    fontSize: 9,
    lineHeight: 12,
    marginBottom: 2,
  },
  toast: {
    position: 'absolute',
    top: 80,
    left: 20,
    right: 20,
    backgroundColor: '#34d399',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 100,
    gap: 6,
  },
  toastText: {
    color: '#0f172a',
    fontWeight: '700',
    fontSize: 11,
    textAlign: 'center',
  }
});