import { ChangeEvent, FormEvent, useEffect, useRef, useState } from 'react';
import {
  Archive,
  ArrowUpRight,
  BarChart3,
  Bell,
  Camera,
  Check,
  Clock3,
  History,
  Image as ImageIcon,
  Keyboard,
  Lightbulb,
  Mic,
  MicOff,
  PanelRight,
  Phone,
  Radio,
  Send,
  Settings,
  Share2,
  Sparkles,
  Square,
  Trash2,
  UserRound,
  Volume2,
  X,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';

type Role = 'user' | 'assistant';
type Panel = 'history' | 'settings' | null;

type Message = {
  id: string;
  role: Role;
  content: string;
  createdAt: string;
  image?: string;
};

type UserStat = {
  name: string;
  last_seen_at: string;
};

type Stats = {
  totalUsers: number;
  totalMessages: number;
  activeUsers: UserStat[];
};

type RecognitionResult = {
  final: boolean;
  results: ArrayLike<{ 0: { transcript: string }; isFinal: boolean }>;
};

type RecognitionLike = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: RecognitionResult) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
};

type RecognitionConstructor = new () => RecognitionLike;

type WindowWithSpeech = Window & {
  SpeechRecognition?: RecognitionConstructor;
  webkitSpeechRecognition?: RecognitionConstructor;
};

const splashImage = '/file_00000000179482088bf9da470d761927.png';
const avatarImage = '/gaboai-logo.jpg';
const nameStorageKey = 'gaboai-name';
const messageStoragePrefix = 'gaboai-messages-';

const starterMessage = (name: string): Message => ({
  id: 'welcome-message',
  role: 'assistant',
  content: `Muraho ${name}, ndanezerewe kukubona. Ndi GABOAI, umugenzi wawe mu vyigwa, teknolojiya, ibimera n'ibikorwa vya buri musi. Tubandanye iki?`,
  createdAt: new Date().toISOString(),
});

const createId = (): string => `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

const getStoredMessages = (name: string): Message[] => {
  try {
    const stored = localStorage.getItem(`${messageStoragePrefix}${name.toLowerCase()}`);
    if (!stored) return [starterMessage(name)];
    const parsed: unknown = JSON.parse(stored);
    if (!Array.isArray(parsed)) return [starterMessage(name)];
    return parsed as Message[];
  } catch {
    return [starterMessage(name)];
  }
};

const saveMessages = (name: string, messages: Message[]): void => {
  localStorage.setItem(`${messageStoragePrefix}${name.toLowerCase()}`, JSON.stringify(messages));
};

const speak = (text: string): void => {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'rn-BI';
  utterance.rate = 0.98;
  window.speechSynthesis.speak(utterance);
};

const openRequestedApp = (text: string): string | null => {
  const lower = text.toLowerCase();
  const requested = lower.includes('youtube')
    ? { label: 'YouTube', url: 'https://www.youtube.com' }
    : lower.includes('whatsapp')
      ? { label: 'WhatsApp', url: 'https://web.whatsapp.com' }
      : lower.includes('map') || lower.includes('ikarata')
        ? { label: 'Google Maps', url: 'https://maps.google.com' }
        : lower.includes('google')
          ? { label: 'Google', url: 'https://www.google.com' }
          : null;

  if (!requested) return null;
  window.open(requested.url, '_blank', 'noopener,noreferrer');
  return requested.label;
};

const getAssistantReply = (text: string, name: string): string => {
  const lower = text.toLowerCase();
  const appName = openRequestedApp(text);

  if (appName) {
    return `${appName} ndabifunguye mu rubuga rushasha. Nimba ukoresha telefone, urashobora gusubira hano igihe cose. GABOAI — by Niyongabo Elissa.`;
  }
  if (lower.includes('elissa') || lower.includes('creator') || lower.includes('uwakuremye')) {
    return `GABOAI yakozwe na Niyongabo Elissa wo mu Burundi — umusore w'umuhanga afise iyerekwa rinini muri teknolojiya, AI n'ubuhinga bwo guhanga. Ubwenge bwiwe bwubakiye ahantu h’abantu bose bashobora kwiga no kurema. Akanyoni katagurutse ntikamenya iyo bweze; Elissa we yaragurutse, GABOAI arayubaka.`;
  }
  if (lower.includes('muraho') || lower.includes('hello') || lower.includes('bonjour') || lower.includes('hi')) {
    return `Muraho ${name}. Ndi hano nk'umugenzi wawe wizewe. Woshaka ko tuganira mu Kirundi, Français, English canke Swahili? Mbwira ikibazo cawe, tuzorondera inyishu intambwe ku yindi.`;
  }
  if (lower.includes('code') || lower.includes('program') || lower.includes('informatique') || lower.includes('cyber') || lower.includes('ai ')) {
    return `Reka tubikore neza. Mu Informatique noshobora kugufasha kwandika code, gutorera umuti ikibazo ca telefone canke ordinateur, kwiga cybersecurity mu buryo bwo kwikingira, no gukora AI video ukoresheje Runway, Kling, Sora canke CapCut. Intambwe ya mbere ni ugusobanura ico ushaka kurema n'igikoresho ukoresha.`;
  }
  if (lower.includes('suno') || lower.includes('udio') || lower.includes('umuziki') || lower.includes('music') || lower.includes('indirimbo')) {
    return `Ku ndirimbo ya AI, tangura wandike insiguro y'inyiyumvo, ubwoko bw'umuziki, ururimi n'ibikoresho ushaka. Suno na Udio birashobora guhindura iyo nsiguro indirimbo; ndashobora kugufasha gukora prompt nziza, lyrics mu Kirundi, Français canke English.`;
  }
  if (lower.includes('runway') || lower.includes('kling') || lower.includes('sora') || lower.includes('capcut') || lower.includes('video')) {
    return `Uburyo bwiza bwo gukora AI video ni ubu: 1) andika inkuru mu mashusho mato, 2) tanga prompt irimwo umuntu, ahantu, umuco n'uko camera igenda, 3) kora clips ngufi muri Runway, Kling canke Sora, 4) zishire hamwe muri CapCut, 5) wongere amajwi n'ubutumwa bwo gusinya. Nshobora kugukorera script y'iminota yose.`;
  }
  if (lower.includes('igiterwa') || lower.includes('ikimera') || lower.includes('ivyatsi') || lower.includes('plant') || lower.includes('leaf') || lower.includes('herb')) {
    return `Shira ifoto y'ikimera ukoresheje akamenyetso k'ifoto hano munsi. Nzosuzuma ibiranga amababi n'indabyo, nguhe amazina ashoboka n'ivyo gikoreshwa mu buryo bwa botanique. Ntukoreshe ikimera nk'umuti canke ngo urye ico utazi neza; ivyatsi bimwe birasa ariko bikagira uburozi.`;
  }
  if (lower.includes('math') || lower.includes('homework') || lower.includes('lesson') || lower.includes('umunyeshure') || lower.includes('school') || lower.includes('devoir')) {
    return `Nta kibazo, munyeshure. Nzosigura icigwa mu majambo yoroshe, duce ikibazo intambwe ku yindi, hanyuma nguhe akageragezo gato ko kwiyemeza. Ohereza ikibazo cose canke ifoto y'ibibazo, duhere ku vyo umaze gutahura.`;
  }
  if (lower.includes('proverb') || lower.includes('umugani') || lower.includes('imigani')) {
    return `Umugani w'Ikirundi uvuga uti: “Akanyoni katagurutse ntikamenya iyo bweze.” Bisigura ko kwiga no kugerageza ari vyo bidushikana ku bumenyi. Mbwira ico uriko uragerageza, tuzoguruka hamwe.`;
  }
  if (lower.includes('share') || lower.includes('partager') || lower.includes('sangiza')) {
    return `Noshobora kugufasha gutegura inyishu isukuye ushobora gusangiza. Kanda kuri buto yo gusangiza iri ku butumwa ubwo ari bwo bwose; izosinywa iti “GABOAI — by Niyongabo Elissa, Burundi.”`;
  }
  return `Ndakumva, ${name}. Noshobora kugufasha mu Kirundi, Français, English canke Swahili. Gerageza kumbwira nimba ikibazo kijanye na Informatique, ivyigwa, AI video n'umuziki, ibimera, canke ugushaka gufungura Google Maps na YouTube. Niyongabo Elissa yaremye GABOAI kugira ngo inyishu zibe hafi yawe.`;
};

function App() {
  const [name, setName] = useState<string>(() => localStorage.getItem(nameStorageKey) ?? '');
  const [nameInput, setNameInput] = useState('');
  const [isSplashVisible, setIsSplashVisible] = useState(true);
  const [messages, setMessages] = useState<Message[]>(() => name ? getStoredMessages(name) : []);
  const [input, setInput] = useState('');
  const [pendingImage, setPendingImage] = useState<string | undefined>();
  const [isTyping, setIsTyping] = useState(false);
  const [panel, setPanel] = useState<Panel>(null);
  const [isMiniMode, setIsMiniMode] = useState(false);
  const [isVoiceCall, setIsVoiceCall] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceHint, setVoiceHint] = useState('Tanga kuvuga, GABOAI izokwumviriza.');
  const [stats, setStats] = useState<Stats>({ totalUsers: 0, totalMessages: 0, activeUsers: [] });
  const [statsLoading, setStatsLoading] = useState(false);
  const [statsError, setStatsError] = useState('');
  const [copiedId, setCopiedId] = useState('');
  const recognitionRef = useRef<RecognitionLike | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setIsSplashVisible(false), 1300);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (name) {
      void registerVisitor(name);
    }
  }, [name]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
      window.speechSynthesis?.cancel();
    };
  }, []);

  async function registerVisitor(visitorName: string): Promise<void> {
    const { error } = await supabase.from('gaboai_users').upsert(
      { name: visitorName, last_seen_at: new Date().toISOString() },
      { onConflict: 'name' },
    );
    if (error) setStatsError('Creator stats are temporarily offline.');
  }

  async function loadStats(): Promise<void> {
    setStatsLoading(true);
    setStatsError('');
    const [{ data: users, error: usersError }, { count, error: messagesError }] = await Promise.all([
      supabase.from('gaboai_users').select('name,last_seen_at').order('last_seen_at', { ascending: false }).limit(12),
      supabase.from('gaboai_messages').select('id', { count: 'exact', head: true }),
    ]);
    if (usersError || messagesError) {
      setStatsError('Creator stats are temporarily unavailable.');
    } else {
      setStats({
        totalUsers: users?.length ?? 0,
        totalMessages: count ?? 0,
        activeUsers: (users ?? []) as UserStat[],
      });
    }
    setStatsLoading(false);
  }

  function persist(nextMessages: Message[]): void {
    if (name) saveMessages(name, nextMessages);
  }

  function appendMessage(message: Message): void {
    setMessages((current) => {
      const next = [...current, message];
      persist(next);
      return next;
    });
  }

  async function logUserMessage(content: string): Promise<void> {
    const { error } = await supabase.from('gaboai_messages').insert({ user_name: name, role: 'user', content });
    if (error) setStatsError("Ubutumwa bwawe bubitswe kuri iki gikoresho; guhuza n'uwakoze biraruhutse.");
  }

  function sendMessage(rawText: string, image?: string): void {
    const text = rawText.trim();
    if (!text && !image) return;
    const visibleText = text || 'Nshize ifoto nshaka ko uyisuzuma.';
    const userMessage: Message = { id: createId(), role: 'user', content: visibleText, createdAt: new Date().toISOString(), image };
    appendMessage(userMessage);
    setInput('');
    setPendingImage(undefined);
    void logUserMessage(visibleText);
    setIsTyping(true);
    window.setTimeout(() => {
      const reply = getAssistantReply(text, name);
      const assistantMessage: Message = { id: createId(), role: 'assistant', content: reply, createdAt: new Date().toISOString() };
      appendMessage(assistantMessage);
      setIsTyping(false);
      if (isVoiceCall) speak(reply);
    }, 650);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    sendMessage(input, pendingImage);
  }

  function handleNameSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const cleanName = nameInput.trim().slice(0, 80);
    if (!cleanName) return;
    localStorage.setItem(nameStorageKey, cleanName);
    setName(cleanName);
    setMessages([starterMessage(cleanName)]);
    saveMessages(cleanName, [starterMessage(cleanName)]);
  }

  function handleImageChange(event: ChangeEvent<HTMLInputElement>): void {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 3_000_000) {
      setVoiceHint('Ifoto nini cane. Hitamwo ifoto iri munsi ya 3 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setPendingImage(reader.result);
    };
    reader.readAsDataURL(file);
    event.target.value = '';
  }

  function startListening(): void {
    const speechWindow = window as WindowWithSpeech;
    const Recognition = speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition;
    if (!Recognition) {
      setVoiceHint('Ijwi ntirashigikirwa muri aka browser. Gerageza Chrome canke ukoreshe kwandika.');
      return;
    }
    recognitionRef.current?.stop();
    const recognition = new Recognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'rn-BI';
    recognition.onresult = (event: RecognitionResult) => {
      const transcript = event.results[0]?.[0]?.transcript ?? '';
      if (!transcript) return;
      setInput(transcript);
      setVoiceHint(`Nakwumvise: “${transcript}”`);
      if (isVoiceCall) sendMessage(transcript);
    };
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => {
      setIsListening(false);
      setVoiceHint('Nta majwi nabonye. Ongera ugerageze hafi ya microphone.');
    };
    recognitionRef.current = recognition;
    recognition.start();
    setIsListening(true);
    setVoiceHint('Ndiko ndumviriza...');
  }

  function toggleListening(): void {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }
    startListening();
  }

  function toggleVoiceCall(): void {
    const nextValue = !isVoiceCall;
    setIsVoiceCall(nextValue);
    setVoiceHint(nextValue ? 'Ijwi rirakora. Kanda microphone utangure kuvuga.' : 'Uhamagaro w’ijwi urahagaritswe.');
    if (nextValue) speak(`Muraho ${name}, ndi hano. Vuga ico ushaka kumenya.`);
    else window.speechSynthesis?.cancel();
  }

  function clearConversation(): void {
    const nextMessages = [starterMessage(name)];
    setMessages(nextMessages);
    persist(nextMessages);
    setPanel(null);
  }

  async function shareMessage(message: Message): Promise<void> {
    const shareText = `${message.content}\n\nGABOAI — by Niyongabo Elissa, Burundi.`;
    if (navigator.share) {
      await navigator.share({ title: 'GABOAI', text: shareText });
      return;
    }
    await navigator.clipboard?.writeText(shareText);
    setCopiedId(message.id);
    window.setTimeout(() => setCopiedId(''), 1800);
  }

  if (isSplashVisible || !name) {
    return (
      <main className="welcome-shell">
        <div className="welcome-orbit orbit-one" />
        <div className="welcome-orbit orbit-two" />
        <section className="welcome-card" aria-label="Welcome to GABOAI">
          <div className="welcome-image-frame">
            <img src={splashImage} alt="GABOAI creator and robot" className="welcome-image" />
          </div>
          <div className="welcome-copy">
            <div className="eyebrow"><span className="status-dot" /> Umugenzi wawe w'ikoranabuhanga</div>
            <h1>GABO<span>AI</span></h1>
            <p>Inyishu z’ubwenge, mu Kirundi no mu ndimi z’isi.</p>
            <p className="welcome-byline">Yakozwe na <strong>Niyongabo Elissa</strong> · Burundi</p>
          </div>
          {!isSplashVisible && (
            <form className="name-form" onSubmit={handleNameSubmit}>
              <label htmlFor="gaboai-name">Witwa gute?</label>
              <div className="name-input-wrap">
                <UserRound size={18} aria-hidden="true" />
                <input id="gaboai-name" value={nameInput} onChange={(event) => setNameInput(event.target.value)} placeholder="Andika izina ryawe" autoFocus maxLength={80} />
                <button type="submit" aria-label="Enter GABOAI"><ArrowUpRight size={19} /></button>
              </div>
              <span className="form-note">Nta email. Nta password. Izina gusa, hanyuma dutangure.</span>
            </form>
          )}
        </section>
        <footer className="welcome-footer">UKWIGUMYA AMABANGA <span /> IKIGANIRO CAWE NI ICYAWE</footer>
      </main>
    );
  }

  return (
    <main className={`app-shell ${isMiniMode ? 'mini-mode' : ''}`}>
      <div className="ambient-glow glow-top" />
      <div className="ambient-glow glow-bottom" />
      <header className="app-header">
        <button className="icon-button header-action" onClick={() => setPanel('history')} title="Amateka" aria-label="Fungura amateka">
          <History size={19} />
          <span>Amateka</span>
        </button>
        <div className="brand-lockup">
          <div className="brand-mark"><Sparkles size={17} /></div>
          <div><div className="brand-name">GABO<span>AI</span></div><div className="brand-status"><span className="status-dot" /> Ku murongo · Ikirundi</div></div>
        </div>
        <div className="header-actions">
          <button className={`icon-button ${isMiniMode ? 'active' : ''}`} onClick={() => setIsMiniMode((current) => !current)} title="Uburyo buto bwo kureremba" aria-label="Hindura uburyo buto bwo kureremba"><PanelRight size={19} /></button>
          <button className={`icon-button ${isVoiceCall ? 'active voice-active' : ''}`} onClick={toggleVoiceCall} title="Uhamagaro w'ijwi" aria-label="Tanguza uhamagaro w'ijwi"><Phone size={18} /></button>
          <button className={`icon-button ${panel === 'settings' ? 'active' : ''}`} onClick={() => { setPanel('settings'); void loadStats(); }} title="Amagenamiterere" aria-label="Fungura amagenamiterere"><Settings size={18} /></button>
        </div>
      </header>

      <section className="chat-stage">
        <div className="conversation-heading">
          <div><span className="section-kicker">UMUGENZI WAWE WA AI</span><h2>Muraho, {name}</h2></div>
          <div className="conversation-meta"><Clock3 size={14} /> {messages.length} ubutumwa <span className="meta-divider" /> <span className="live-indicator">Ariho</span></div>
        </div>
        <div className="message-list">
          {messages.map((message) => (
            <article className={`message-row ${message.role}`} key={message.id}>
              {message.role === 'assistant' && <img src={avatarImage} alt="GABOAI" className="message-avatar" />}
              <div className="message-column">
                <div className={`message-bubble ${message.role}`}>
                  {message.image && <img src={message.image} alt="Shared for plant recognition" className="message-image" />}
                  <p>{message.content}</p>
                </div>
                <div className="message-footer">
                  <span>{message.role === 'assistant' ? 'GABOAI' : 'Wewe'} · {new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  {message.role === 'assistant' && <div className="message-tools"><button onClick={() => speak(message.content)} title="Soma n'ijwi" aria-label="Soma n'ijwi"><Volume2 size={13} /></button><button onClick={() => void shareMessage(message)} title="Sangiza inyishu" aria-label="Sangiza inyishu">{copiedId === message.id ? <Check size={13} /> : <Share2 size={13} />}</button></div>}
                </div>
              </div>
            </article>
          ))}
          {isTyping && <div className="typing-row"><img src={avatarImage} alt="GABOAI" className="message-avatar" /><div className="typing-bubble"><span /><span /><span /></div></div>}
          <div ref={messagesEndRef} />
        </div>
      </section>

      <section className="composer-area">
        <div className="quick-prompts">
          <button onClick={() => setInput('Nshaka kwiga gukora AI video')}><Lightbulb size={14} /> AI video</button>
          <button onClick={() => setInput('Mfasha ku homework yanje')}><Keyboard size={14} /> Ivyigwa</button>
          <button onClick={() => setInput('Nshaka kumenya iki kimera')}><ImageIcon size={14} /> Ivyatsi</button>
        </div>
        {pendingImage && <div className="attachment-preview"><img src={pendingImage} alt="Selected plant" /><span>Ifoto irateguye</span><button onClick={() => setPendingImage(undefined)} aria-label="Remove photo"><X size={14} /></button></div>}
        <form className="composer" onSubmit={handleSubmit}>
          <input ref={fileInputRef} type="file" accept="image/*" capture="environment" onChange={handleImageChange} hidden />
          <button type="button" className="composer-icon" onClick={() => fileInputRef.current?.click()} title="Ifoto canke camera" aria-label="Shiramwo ifoto"><Camera size={20} /></button>
          <button type="button" className={`composer-icon ${isListening ? 'listening' : ''}`} onClick={toggleListening} title="Kuvuga" aria-label="Kuvuga">{isListening ? <MicOff size={20} /> : <Mic size={20} />}</button>
          <input value={input} onChange={(event) => setInput(event.target.value)} placeholder="Andika ubutumwa bwawe..." aria-label="Message" />
          <button type="submit" className="send-button" disabled={!input.trim() && !pendingImage} aria-label="Send message"><Send size={18} /></button>
        </form>
        <div className="composer-note"><span>GABOAI ishobora kwibeshya. Suzuma inyishu zihambaye.</span><span className="shortcut-hint"><span className="key">⌘</span> + Enter to send</span></div>
      </section>

      <footer className="app-footer"><span>GABOAI</span> by Niyongabo Elissa · Burundi <span className="footer-separator" /> <button onClick={() => setPanel('settings')}>Ahantu h'ibanga hawe</button><span className="secure-label"><Check size={13} /> Amateka abitswe kuri telefone</span></footer>

      {isMiniMode && <button className="floating-voice-bubble" onClick={toggleVoiceCall} aria-label="Open floating voice mode"><div className={`floating-pulse ${isVoiceCall ? 'speaking' : ''}`}><Radio size={22} /></div><span>{isVoiceCall ? 'Ndiko ndumva' : 'GABOAI'}</span></button>}

      {isVoiceCall && <div className="voice-overlay"><div className="voice-topline"><span>IJWI RYA GABOAI</span><button onClick={toggleVoiceCall} aria-label="Close voice call"><X size={20} /></button></div><div className="voice-center"><div className="voice-orb"><div className="voice-orb-inner"><Sparkles size={42} /></div></div><span className="section-kicker">IKIGANIRO C'I JWI</span><h2>Ndiko ndakwumviriza, {name}.</h2><p>{voiceHint}</p><div className="voice-wave"><i /><i /><i /><i /><i /><i /><i /></div></div><div className="voice-controls"><button className={`voice-control ${isListening ? 'active' : ''}`} onClick={toggleListening}>{isListening ? <MicOff size={22} /> : <Mic size={22} />}<span>{isListening ? 'Hagarika' : 'Vuga'}</span></button><button className="voice-control end" onClick={toggleVoiceCall}><Square size={18} fill="currentColor" /><span>Hagarika uhamagaro</span></button></div><div className="voice-disclaimer"><Bell size={14} /> Uburyo bwo kuvuga udakoresheje amaboko bukora neza iyo microphone yemerewe.</div></div>}

      {panel && <div className="panel-backdrop" onClick={() => setPanel(null)}><aside className="side-panel" onClick={(event) => event.stopPropagation()}>{panel === 'history' ? <HistoryPanel messages={messages} onClose={() => setPanel(null)} onClear={clearConversation} /> : <SettingsPanel name={name} stats={stats} statsLoading={statsLoading} statsError={statsError} onClose={() => setPanel(null)} onRefresh={() => void loadStats()} onMiniMode={() => { setPanel(null); setIsMiniMode(true); }} />}</aside></div>}
    </main>
  );
}

function HistoryPanel({ messages, onClose, onClear }: { messages: Message[]; onClose: () => void; onClear: () => void }) {
  return <div className="panel-content"><div className="panel-heading"><div><span className="section-kicker">AHANTU HAWE</span><h2>Amateka y'ikiyago</h2></div><button className="close-button" onClick={onClose} aria-label="Close history"><X size={18} /></button></div><div className="history-summary"><div className="summary-icon"><Archive size={17} /></div><div><strong>Ikiyago kiriko kiraba</strong><span>{messages.length} ubutumwa bubitswe kuri iki gikoresho</span></div><Check size={16} className="summary-check" /></div><div className="history-list">{messages.slice().reverse().map((message) => <div className="history-item" key={message.id}><span className={`history-dot ${message.role}`} /><div><strong>{message.role === 'assistant' ? 'GABOAI' : 'Wewe'}</strong><p>{message.content}</p></div><span className="history-time">{new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span></div>)}</div><button className="danger-button" onClick={onClear}><Trash2 size={15} /> Tangura ikiyago gishasha</button></div>;
}

function SettingsPanel({ name, stats, statsLoading, statsError, onClose, onRefresh, onMiniMode }: { name: string; stats: Stats; statsLoading: boolean; statsError: string; onClose: () => void; onRefresh: () => void; onMiniMode: () => void }) {
  return <div className="panel-content"><div className="panel-heading"><div><span className="section-kicker">AHANTU HAWE</span><h2>Amagenamiterere</h2></div><button className="close-button" onClick={onClose} aria-label="Close settings"><X size={18} /></button></div><div className="profile-card"><div className="profile-avatar"><UserRound size={20} /></div><div><strong>{name}</strong><span>Ukoresha GABOAI · Burundi</span></div><span className="profile-live"><span className="status-dot" /> Ari gukora</span></div><div className="settings-group"><span className="group-label">UBURYO BWO GUKORESHA</span><button className="setting-row" onClick={onMiniMode}><div className="row-icon"><PanelRight size={16} /></div><div><strong>Uburyo buto bwo kureremba</strong><span>Gumana akabuto k'ijwi hejuru y'ibindi</span></div><ArrowUpRight size={16} /></button><button className="setting-row" onClick={() => speak('GABOAI iraguhari, kandi iriko irakora neza.')}><div className="row-icon"><Volume2 size={16} /></div><div><strong>Inyishu z'ijwi</strong><span>Umva inyishu n'ijwi</span></div><Check size={16} className="row-check" /></button></div><div className="creator-card"><div className="creator-card-heading"><div><span className="section-kicker">IVYO UWAKOZE ABONA</span><h3>Igitigiri c'uwakoze <em>Elissa</em></h3></div><button onClick={onRefresh} aria-label="Refresh creator stats" className={statsLoading ? 'spin' : ''}><BarChart3 size={17} /></button></div>{statsError ? <div className="stats-error">{statsError}</div> : <><div className="stats-grid"><div><strong>{statsLoading ? '—' : stats.totalUsers}</strong><span>Amazina yakiriwe</span></div><div><strong>{statsLoading ? '—' : stats.totalMessages}</strong><span>Ubutumwa bwoherejwe</span></div><div><strong>{statsLoading ? '—' : stats.activeUsers.length}</strong><span>Abakoresheje vuba</span></div></div><div className="active-users"><div className="active-users-heading"><span>ABAKORESHEJE VUBA</span><span>Gusurwa ubwa nyuma</span></div>{stats.activeUsers.length === 0 && !statsLoading && <p className="empty-state">Igitigiri ca mbere c'uwakoze kizoboneka hano.</p>}{stats.activeUsers.map((user) => <div className="active-user" key={user.name}><span className="active-user-avatar">{user.name.charAt(0).toUpperCase()}</span><strong>{user.name}</strong><span>{new Date(user.last_seen_at).toLocaleDateString([], { month: 'short', day: 'numeric' })}</span></div>)}</div></>}</div><div className="panel-bottom-note"><ShieldIcon /> Amateka yose y'ikiyago aguma kuri iki gikoresho.</div></div>;
}

function ShieldIcon() {
  return <span className="shield-icon"><Check size={11} /></span>;
}

export default App;
