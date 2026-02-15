
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  Settings, Volume2, VolumeX, ShieldAlert, ShieldCheck, RefreshCcw, 
  Info, ChevronRight, History, AlertTriangle, Power, Minus, Plus, 
  RotateCcw, Wifi, Lock, Cpu, ArrowRight, Smartphone, Flame, Bluetooth, 
  Loader2, CheckCircle, Search, MessageSquare, ListFilter
} from 'lucide-react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from 'recharts';
import { DeviceState, CylinderType, CYLINDERS, HistoryPoint, EventLog } from './types';
import { getSafetyAdvice } from './services/geminiService';
import Gauge from './components/Gauge';

const INITIAL_STATE: DeviceState = {
  percentage: 85,
  currentWeight: 14.5,
  gasWeight: 11.1,
  tara: 3.4,
  cylinderType: CylinderType.P13,
  leakInternal: false,
  leakExternal: false,
  isMuted: false,
  relayActive: true,
  mq2InternalValue: 45,
  mq2ExternalValue: 32,
  lastUpdate: new Date()
};

const MOCK_HISTORY: HistoryPoint[] = [
  { time: '08:00', weight: 11.5 },
  { time: '10:00', weight: 11.45 },
  { time: '12:00', weight: 11.3 },
  { time: '14:00', weight: 11.25 },
  { time: '16:00', weight: 11.2 },
  { time: '18:00', weight: 11.1 },
];

const LoginScreen: React.FC<{ onConnect: () => void }> = ({ onConnect }) => {
  const [step, setStep] = useState<'welcome' | 'scanning' | 'deviceFound' | 'credentials' | 'provisioning'>('welcome');
  const [ssid, setSsid] = useState('WiFi_Home_2.4G');
  const [password, setPassword] = useState('');
  const [detectedDevices, setDetectedDevices] = useState<{id: string, name: string}[]>([]);

  const startScanning = () => {
    setStep('scanning');
    setTimeout(() => {
      setDetectedDevices([{ id: 'SIMES-GX-8821', name: 'Monitor SIMES GÁS v2.1' }]);
      setStep('deviceFound');
    }, 2500);
  };

  const selectDevice = () => setStep('credentials');

  const handleProvision = (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) return alert("Por favor, insira a senha do seu Wi-Fi.");
    setStep('provisioning');
    setTimeout(() => {
      onConnect();
    }, 4500);
  };

  return (
    <div className="flex flex-col h-full p-8 bg-gray-950 justify-center items-center relative overflow-hidden safe-top safe-bottom">
      <div className="absolute top-[-10%] right-[-10%] w-64 h-64 bg-blue-600/10 rounded-full blur-[100px]" />
      <div className="absolute bottom-[-10%] left-[-10%] w-64 h-64 bg-blue-600/10 rounded-full blur-[100px]" />

      {step === 'welcome' && (
        <div className="text-center space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="relative inline-block">
            <div className="bg-blue-600 p-6 rounded-[2.5rem] shadow-[0_20px_50px_rgba(37,99,235,0.4)]">
              <Flame className="w-16 h-16 text-white fill-white" />
            </div>
            <div className="absolute -bottom-2 -right-2 bg-gray-900 border-2 border-gray-800 p-2 rounded-xl">
              <Bluetooth className="w-6 h-6 text-blue-400" />
            </div>
          </div>
          <div className="space-y-2">
            <h1 className="text-4xl font-black tracking-tighter uppercase">SIMES GÁS</h1>
            <p className="text-gray-400 text-sm max-w-[240px] mx-auto leading-relaxed">
              Inicie a detecção Bluetooth para configurar seu monitor.
            </p>
          </div>
          <button onClick={startScanning} className="w-full bg-white text-black font-black py-5 rounded-3xl flex items-center justify-center gap-3 active:scale-95 transition-all shadow-xl">
            DETECTAR PRODUTO <Search className="w-5 h-5" />
          </button>
        </div>
      )}

      {step === 'scanning' && (
        <div className="text-center space-y-8 animate-in fade-in duration-500">
          <div className="relative flex items-center justify-center">
            <div className="absolute w-48 h-48 border-2 border-blue-500/20 rounded-full animate-ping" />
            <div className="bg-blue-600/20 p-8 rounded-full">
              <Bluetooth className="w-12 h-12 text-blue-500 animate-pulse" />
            </div>
          </div>
          <h2 className="text-xl font-black uppercase tracking-widest text-blue-500">Buscando...</h2>
        </div>
      )}

      {step === 'deviceFound' && (
        <div className="w-full space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="text-center space-y-2">
            <CheckCircle className="text-green-500 w-16 h-16 mx-auto mb-4" />
            <h2 className="text-2xl font-black tracking-tight">Produto Encontrado</h2>
          </div>
          <div className="space-y-3">
            {detectedDevices.map(device => (
              <button key={device.id} onClick={selectDevice} className="w-full flex items-center justify-between p-5 bg-gray-900 border border-blue-500/30 rounded-3xl group active:scale-95 transition-all">
                <div className="flex items-center gap-4">
                  <div className="bg-blue-600 p-2 rounded-xl"><Cpu className="w-5 h-5 text-white" /></div>
                  <div className="text-left"><p className="font-bold text-sm">{device.name}</p></div>
                </div>
                <ArrowRight className="w-5 h-5 text-blue-400" />
              </button>
            ))}
          </div>
        </div>
      )}

      {step === 'credentials' && (
        <form onSubmit={handleProvision} className="w-full space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
          <h2 className="text-2xl font-black tracking-tight text-blue-400 text-center">Configurar Wi-Fi</h2>
          <div className="space-y-4">
            <div className="relative"><Wifi className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" /><input type="text" placeholder="Nome da Rede (SSID)" value={ssid} onChange={(e) => setSsid(e.target.value)} className="w-full bg-gray-900 border border-gray-800 rounded-2xl py-5 pl-12 pr-4 text-sm font-bold placeholder:text-gray-600 focus:border-blue-500 outline-none" /></div>
            <div className="relative"><Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" /><input type="password" placeholder="Senha da Rede Wi-Fi" value={password} onChange={(e) => setPassword(e.target.value)} autoFocus className="w-full bg-gray-900 border border-gray-800 rounded-2xl py-5 pl-12 pr-4 text-sm font-bold placeholder:text-gray-600 focus:border-blue-500 outline-none" /></div>
          </div>
          <button type="submit" className="w-full bg-blue-600 text-white font-black py-5 rounded-3xl active:scale-95 transition-all shadow-xl">SINCROZINAR HARDWARE</button>
        </form>
      )}

      {step === 'provisioning' && (
        <div className="text-center space-y-8 animate-in fade-in duration-500">
          <Loader2 className="w-20 h-20 text-blue-500 animate-spin mx-auto mb-6" />
          <h2 className="text-xl font-black uppercase tracking-widest text-blue-400">Provisionando</h2>
        </div>
      )}
    </div>
  );
};

const App: React.FC = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [state, setState] = useState<DeviceState>(INITIAL_STATE);
  const [aiAdvice, setAiAdvice] = useState<string>("Analisando status do sistema...");
  const [activeTab, setActiveTab] = useState<'status' | 'history' | 'settings'>('status');
  const [eventLogs, setEventLogs] = useState<EventLog[]>(() => {
    const saved = localStorage.getItem('simes_logs');
    return saved ? JSON.parse(saved) : [];
  });
  
  const lastNotifiedPercent = useRef<number>(101);
  const leakAlertSent = useRef<boolean>(false);

  useEffect(() => {
    localStorage.setItem('simes_logs', JSON.stringify(eventLogs));
  }, [eventLogs]);

  const calculateNewState = (prev: DeviceState, customWeights?: Partial<DeviceState>) => {
    const next = { ...prev, ...customWeights };
    const cylinder = CYLINDERS[next.cylinderType];
    const gasWeight = Math.max(0, next.currentWeight - next.tara);
    const percentage = (gasWeight / cylinder.maxWeight) * 100;
    return { ...next, gasWeight, percentage: Math.min(100, percentage) };
  };

  const addEventLog = useCallback((message: string, type: 'alert' | 'leak' | 'refill') => {
    const newEvent: EventLog = {
      id: Date.now().toString(),
      time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      message,
      type
    };
    setEventLogs(prev => [newEvent, ...prev].slice(0, 50));
  }, []);

  const sendUINotification = useCallback((title: string, message: string) => {
    if (Notification.permission === 'granted') {
      new Notification(title, { body: message });
    }
  }, []);

  useEffect(() => {
    if (!isConnected) return;
    const currentPercentInt = Math.floor(state.percentage);
    
    if (currentPercentInt <= 10 && currentPercentInt < lastNotifiedPercent.current) {
      const msg = `GÁS ACABANDO: ${currentPercentInt}%`;
      sendUINotification("SIMES GÁS - Alerta", msg);
      addEventLog(msg, 'alert');
      lastNotifiedPercent.current = currentPercentInt;
    } 
    else if (currentPercentInt > 10) {
      if (lastNotifiedPercent.current <= 10) addEventLog("Botijão Renovado", "refill");
      lastNotifiedPercent.current = 101;
    }

    if ((state.leakInternal || state.leakExternal) && !leakAlertSent.current) {
      sendUINotification("PERIGO: GÁS VAZANDO", "Válvula bloqueada automaticamente.");
      addEventLog("GÁS VAZANDO: Detecção Crítica", "leak");
      leakAlertSent.current = true;
    } else if (!(state.leakInternal || state.leakExternal)) {
      leakAlertSent.current = false;
    }
  }, [state.percentage, state.leakInternal, state.leakExternal, isConnected, sendUINotification, addEventLog]);

  useEffect(() => {
    if ("Notification" in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  useEffect(() => {
    if (!isConnected) return;
    const interval = setInterval(() => {
      setState(prev => {
        const newRawWeight = prev.currentWeight - (Math.random() * 0.005);
        const hasLeak = prev.leakInternal || prev.leakExternal;
        return calculateNewState(prev, {
          currentWeight: newRawWeight,
          lastUpdate: new Date(),
          mq2InternalValue: 40 + Math.random() * 10,
          mq2ExternalValue: 30 + Math.random() * 10,
          relayActive: hasLeak ? false : prev.relayActive,
        });
      });
    }, 5000);
    return () => clearInterval(interval);
  }, [isConnected]);

  const updateAiInsight = useCallback(async () => {
    if (!isConnected) return;
    const advice = await getSafetyAdvice(state);
    setAiAdvice(advice);
  }, [state, isConnected]);

  useEffect(() => {
    if (isConnected) updateAiInsight();
  }, [isConnected]);

  const toggleMute = () => setState(prev => ({ ...prev, isMuted: !prev.isMuted }));
  const toggleRelay = () => {
    if (state.leakInternal || state.leakExternal) {
      alert("Segurança: Válvula travada devido ao vazamento.");
      return;
    }
    setState(prev => ({ ...prev, relayActive: !prev.relayActive }));
  };
  const adjustTara = (amount: number) => setState(prev => calculateNewState(prev, { tara: Math.max(0, prev.tara + amount) }));
  const handleResetTara = () => { if (confirm("Zerar Tara?")) setState(prev => calculateNewState(prev, { tara: 0 })); };
  const changeCylinder = (type: CylinderType) => setState(prev => calculateNewState(prev, { cylinderType: type }));

  if (!isConnected) return <LoginScreen onConnect={() => setIsConnected(true)} />;

  return (
    <div className="max-w-md mx-auto h-screen flex flex-col bg-gray-950 text-gray-100 overflow-hidden relative safe-top safe-bottom">
      {/* Alerta de Vazamento (Overlay) */}
      {(state.leakInternal || state.leakExternal) && (
        <div className="absolute inset-0 z-50 bg-red-600 flex flex-col items-center justify-center p-8 text-center animate-pulse">
          <AlertTriangle className="w-24 h-24 mb-4 text-white" />
          <h1 className="text-4xl font-black mb-2 uppercase">GÁS VAZANDO!</h1>
          <button onClick={() => setState(prev => ({ ...prev, leakInternal: false, leakExternal: false }))} className="bg-white text-red-600 px-10 py-4 rounded-full font-black shadow-2xl mt-8 active:scale-95 transition">SILENCIAR ALARME</button>
        </div>
      )}

      {/* Cabeçalho */}
      <header className="p-6 pb-2 flex justify-between items-center shrink-0">
        <div>
          <h1 className="text-xl font-black flex items-center gap-2">
            <Flame className="text-blue-500 fill-blue-500 w-5 h-5" /> SIMES GÁS
          </h1>
          <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">SISTEMA ATIVO</p>
        </div>
        <div className="flex gap-2">
          <button onClick={toggleMute} className={`p-2.5 rounded-xl transition ${state.isMuted ? 'text-orange-400 bg-orange-400/10' : 'text-blue-400 bg-blue-400/10'}`}>
            {state.isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          </button>
          <button onClick={() => setActiveTab('settings')} className="p-2.5 rounded-xl text-gray-400 bg-gray-900"><Settings className="w-5 h-5" /></button>
        </div>
      </header>

      {/* Conteúdo Principal */}
      <main className="flex-1 overflow-y-auto px-6 pb-32 pt-2 scrollbar-hide space-y-5">
        {activeTab === 'status' && (
          <>
            <div className="flex flex-col items-center justify-center bg-gray-900/40 rounded-[32px] py-4 border border-gray-800/50 shadow-inner relative">
              <Gauge percentage={state.percentage} />
              {state.percentage <= 10 && <span className="absolute top-4 right-4 bg-red-500 text-white text-[8px] font-black px-2 py-1 rounded-full animate-bounce shadow-lg">NÍVEL BAIXO</span>}
              <div className="flex gap-8 mt-2 pb-2">
                <div className="text-center">
                  <p className="text-[10px] uppercase text-gray-500 font-bold mb-0.5 tracking-wider">Peso Líquido</p>
                  <p className="font-mono text-xl font-bold">{state.gasWeight.toFixed(2)}kg</p>
                </div>
                <div className="w-px h-8 bg-gray-800 self-center"></div>
                <div className="text-center">
                  <p className="text-[10px] uppercase text-gray-500 font-bold mb-0.5 tracking-wider">Cilindro</p>
                  <p className="font-mono text-xl font-bold text-blue-400">{state.cylinderType}</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4">
              <button onClick={toggleRelay} className={`w-full flex items-center justify-between p-5 rounded-3xl border-2 transition-all active:scale-[0.98] ${state.relayActive ? 'bg-green-500/10 border-green-500/40' : 'bg-red-500/10 border-red-500/40'}`}>
                <div className="flex items-center gap-3">
                  <div className={`p-2.5 rounded-2xl ${state.relayActive ? 'bg-green-500' : 'bg-red-500'}`}><Power className="w-5 h-5 text-white" /></div>
                  <div className="text-left">
                    <p className="font-black text-xs uppercase">Válvula Principal</p>
                    <p className={`text-[10px] font-bold ${state.relayActive ? 'text-green-400' : 'text-red-400'}`}>{state.relayActive ? 'FLUXO ABERTO' : 'BLOQUEADO'}</p>
                  </div>
                </div>
                <div className={`w-10 h-5 rounded-full relative ${state.relayActive ? 'bg-green-600' : 'bg-gray-700'}`}><div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-all ${state.relayActive ? 'left-5.5' : 'left-0.5'}`} /></div>
              </button>

              <div className="bg-gray-900 border border-gray-800 rounded-3xl p-5 flex flex-col gap-3">
                <div className="flex items-center justify-between px-1">
                  <h2 className="text-[10px] font-black uppercase text-gray-500">Gestão de Tara</h2>
                  <span className="text-[10px] font-bold text-blue-400 bg-blue-400/10 px-2 py-0.5 rounded-full">Bruto: {state.currentWeight.toFixed(2)}kg</span>
                </div>
                <div className="flex items-center justify-between bg-gray-950/50 rounded-2xl p-2 border border-gray-800/50">
                  <button onClick={() => adjustTara(-0.1)} className="p-4 bg-gray-800 rounded-xl active:scale-90 transition shadow-lg"><Minus className="w-5 h-5" /></button>
                  <div className="text-center px-4 font-mono text-2xl font-black">{state.tara.toFixed(1)}kg</div>
                  <button onClick={() => adjustTara(0.1)} className="p-4 bg-gray-800 rounded-xl active:scale-90 transition shadow-lg"><Plus className="w-5 h-5" /></button>
                </div>
                <button onClick={handleResetTara} className="w-full text-[10px] font-black uppercase text-orange-500 flex justify-center items-center gap-1 py-2 active:opacity-50 transition"><RotateCcw className="w-3 h-3" /> Zerar Tara</button>
              </div>
            </div>

            <div className="bg-blue-600/10 border border-blue-500/20 rounded-3xl p-5 flex gap-4 items-start relative shadow-xl">
              <div className="bg-blue-600 rounded-2xl p-2.5"><Info className="w-5 h-5 text-white" /></div>
              <div className="pr-4"><h3 className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-1.5">Consultor IA</h3><p className="text-xs font-medium text-gray-300 italic">"{aiAdvice}"</p></div>
              <button onClick={updateAiInsight} className="absolute top-4 right-4 text-blue-400/30 active:rotate-180 transition-transform duration-500"><RefreshCcw className="w-4 h-4" /></button>
            </div>
          </>
        )}

        {activeTab === 'history' && (
          <div className="space-y-6">
            <div className="bg-gray-900 border border-gray-800 p-5 rounded-3xl h-64 shadow-xl">
              <h3 className="text-[10px] font-black text-gray-500 uppercase mb-4 tracking-widest">Gráfico de Uso 24h</h3>
              <ResponsiveContainer width="100%" height="80%">
                <LineChart data={MOCK_HISTORY}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
                  <XAxis dataKey="time" stroke="#4b5563" fontSize={10} axisLine={false} tickLine={false} />
                  <YAxis domain={['dataMin - 0.2', 'dataMax + 0.2']} stroke="#4b5563" fontSize={10} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: '#030712', border: '1px solid #1f2937', borderRadius: '12px' }} />
                  <Line type="monotone" dataKey="weight" stroke="#3b82f6" strokeWidth={3} dot={{ fill: '#3b82f6', r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-4">
              <h3 className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-2 flex items-center gap-2"><ListFilter className="w-3 h-3" /> Log de Segurança</h3>
              <div className="bg-gray-900 border border-gray-800 rounded-3xl overflow-hidden divide-y divide-gray-800/50 shadow-xl">
                {eventLogs.length > 0 ? eventLogs.map(log => (
                  <div key={log.id} className="p-4 flex gap-4 items-start bg-gray-900/40">
                    <div className={`p-2 rounded-xl shrink-0 ${log.type === 'leak' ? 'bg-red-500/20 text-red-500' : log.type === 'alert' ? 'bg-orange-500/20 text-orange-500' : 'bg-blue-500/20 text-blue-500'}`}>
                      {log.type === 'leak' ? <AlertTriangle className="w-4 h-4" /> : log.type === 'alert' ? <ShieldAlert className="w-4 h-4" /> : <RefreshCcw className="w-4 h-4" />}
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-center mb-0.5"><p className="text-[10px] font-black uppercase tracking-wider">{log.type === 'leak' ? 'Emergência' : log.type === 'alert' ? 'Nível' : 'Evento'}</p><span className="text-[10px] text-gray-600 font-mono">{log.time}</span></div>
                      <p className="text-xs font-bold text-gray-300 leading-tight">{log.message}</p>
                    </div>
                  </div>
                )) : <div className="p-12 text-center text-gray-700 uppercase font-black text-[10px] tracking-widest">Sem registros no momento</div>}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="space-y-8 animate-in slide-in-from-right-4 duration-300">
            <section><h3 className="text-[10px] font-black uppercase text-gray-500 mb-4 tracking-widest ml-2">Configurar Botijão</h3>
              <div className="grid grid-cols-3 gap-3">{Object.values(CylinderType).map(type => (<button key={type} onClick={() => changeCylinder(type)} className={`py-5 rounded-3xl border-2 font-black text-sm transition-all active:scale-95 ${state.cylinderType === type ? 'bg-blue-600 border-blue-500 text-white shadow-lg' : 'bg-gray-900 border-gray-800 text-gray-500'}`}>{type}</button>))}</div>
            </section>
            <section><h3 className="text-[10px] font-black uppercase text-gray-500 mb-4 tracking-widest ml-2">Painel de Testes</h3>
              <div className="space-y-3">
                <button onClick={() => setState(prev => ({...prev, percentage: 9, currentWeight: 1.17 + prev.tara}))} className="w-full bg-orange-600/10 border border-orange-500/20 p-5 rounded-3xl flex items-center justify-between active:scale-[0.98] transition"><p className="font-bold text-sm text-orange-400">Simular Nível 9%</p><ChevronRight className="w-5 h-5 text-orange-500/30" /></button>
                <button onClick={() => setState(prev => ({...prev, leakInternal: true}))} className="w-full bg-red-600/10 border border-red-500/20 p-5 rounded-3xl flex items-center justify-between active:scale-[0.98] transition"><p className="font-bold text-sm text-red-400">Simular Vazamento</p><ChevronRight className="w-5 h-5 text-red-500/30" /></button>
                <button onClick={() => { localStorage.clear(); window.location.reload(); }} className="w-full bg-gray-900 border border-gray-800 p-5 rounded-3xl flex items-center justify-between active:scale-[0.98] transition"><p className="font-bold text-sm text-gray-400">Reiniciar App (Logout)</p><Power className="w-5 h-5 text-gray-700" /></button>
              </div>
            </section>
          </div>
        )}
      </main>

      {/* Navegação Inferior (Barra de App) */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto h-24 bg-gray-950/90 backdrop-blur-2xl border-t border-gray-900/50 flex items-center justify-around px-10 pb-4 shadow-[0_-10px_30px_rgba(0,0,0,0.5)] z-40 safe-bottom">
        <button onClick={() => setActiveTab('status')} className={`flex flex-col items-center gap-1.5 transition-all duration-300 ${activeTab === 'status' ? 'text-blue-400 scale-110' : 'text-gray-600 hover:text-gray-400'}`}>
          <div className={`p-2 rounded-xl transition-colors ${activeTab === 'status' ? 'bg-blue-400/10' : ''}`}><Flame className={`w-6 h-6 ${activeTab === 'status' ? 'fill-blue-400' : ''}`} /></div><span className="text-[9px] font-black uppercase tracking-widest">Status</span>
        </button>
        <button onClick={() => setActiveTab('history')} className={`flex flex-col items-center gap-1.5 transition-all duration-300 ${activeTab === 'history' ? 'text-blue-400 scale-110' : 'text-gray-600 hover:text-gray-400'}`}>
          <div className={`p-2 rounded-xl transition-colors ${activeTab === 'history' ? 'bg-blue-400/10' : ''}`}><History className="w-6 h-6" /></div><span className="text-[9px] font-black uppercase tracking-widest">Uso</span>
        </button>
        <button onClick={() => setActiveTab('settings')} className={`flex flex-col items-center gap-1.5 transition-all duration-300 ${activeTab === 'settings' ? 'text-blue-400 scale-110' : 'text-gray-600 hover:text-gray-400'}`}>
          <div className={`p-2 rounded-xl transition-colors ${activeTab === 'settings' ? 'bg-blue-400/10' : ''}`}><Settings className="w-6 h-6" /></div><span className="text-[9px] font-black uppercase tracking-widest">Ajustes</span>
        </button>
      </nav>
    </div>
  );
};

export default App;
