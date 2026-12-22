import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import * as Lucide from 'lucide-react';
const Icon = ({ name, className, ...props }) => { const C = Lucide[name] || Lucide.Circle; return <C className={className} aria-hidden={props['aria-label'] ? undefined : true} {...props} />; };
import { Button } from '@/components/ui/button';
import { CHAPTERS } from '@/components/nettrap/story';
import SceneArt from '@/components/nettrap/Art';
import { useGame } from '@/components/nettrap/GameState';

export default function TrialPanel() {
  const { save, chapter, finishChapter, t } = useGame();
  const navigate = useNavigate();
  const [beat, setBeat] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [chosen, setChosen] = useState([]);
  const [outcomeSaved, setOutcomeSaved] = useState(false);
  const [fast, setFast] = useState(false);
  const trial = chapter.trial_c;
  const tasks = chapter.investigation_c;
  const beatLabels = [
    'Tuyên bố',
    ...trial.moments_c.map((_, index) => {
      if (index === 0) return 'Đối chất';
      return index === trial.moments_c.length - 1 && trial.moments_c.length > 2 ? 'Nguồn độc lập' : 'Mâu thuẫn';
    }),
    'Kết luận'
  ];
  const required = tasks.filter(task => task.required_c).map(task => task.clue_index_c);
  const ready = required.every(index => save.clues_c.includes(index));
  if (!save.has_session_c) return <Navigate to="/chapters" replace/>;
  if (!ready) return <Navigate to="/investigation" replace/>;
  const conclusionBeat = beatLabels.length - 1;
  const moment = beat > 0 && beat < conclusionBeat ? trial.moments_c[beat - 1] : null;
  const isChapter1 = save.active_c === 0;
  function present(index) {
    if (moment.accepted_c.includes(index)) {
      setFeedback(moment.reply_c);
      setChosen(items => [...items, index]);
      setBeat(beat + 1);
    } else setFeedback(t('An: “Vật chứng này chưa trả lời được câu hỏi. Đối chiếu đúng nguồn và thử lại.”', 'An: "This evidence does not answer the question. Match the right source and try again."'));
  }
  function skipBeatText() {
    if (beat === 0) { setBeat(1); setFeedback(''); return; }
    if (moment) { setFeedback(moment.reply_c); setChosen(items => [...new Set([...items, ...moment.accepted_c])]); setBeat(beat + 1); }
  }
  function decide(decision) {
    if (chapter.number_c === '06') finishChapter({ route_c: decision.route_c });
    else if (chapter.number_c === '07') {
      const optional = tasks.filter(task => task.optional_c).map(task => task.clue_index_c);
      const complete = optional.every(index => save.clues_c.includes(index));
      const ending = decision.ending_c === 'independent' && complete ? 'true' : 'normal';
      const missing = tasks.filter(task => task.optional_c && !save.clues_c.includes(task.clue_index_c)).map(task => task.hotspot_c);
      setFeedback(ending === 'true' ? 'Chuỗi độc lập đầy đủ. Tòa xác nhận sự thật.' : `Chuỗi độc lập còn thiếu mắt xích${missing.length ? `: ${missing.join(', ')}` : ''}. Kết luận tạm thời, chưa đủ nguồn để xác nhận.`);
      finishChapter({ ending_c: ending });
      setOutcomeSaved(true);
      return;
    } else finishChapter();
    navigate('/aftermath');
  }
  return <main className={`relative isolate mx-auto min-h-[calc(100dvh-3.5rem)] max-w-4xl space-y-5 px-4 py-8 sm:px-8 ${isChapter1 ? 'dr-theme' : ''}`}>
    <div className="pointer-events-none fixed inset-0 -z-10 opacity-25"><SceneArt scene="court" className="h-full w-full"/></div>
    {isChapter1 && <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-[linear-gradient(135deg,rgba(255,45,120,.18),transparent_45%,rgba(0,229,255,.12))]" aria-hidden="true"/>}
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-primary">{t('PHIÊN TÒA', 'TRIAL')} · VỤ {chapter.number_c}</p>
        <h1 className="font-heading text-4xl font-bold">{beatLabels.join(' → ')}</h1>
      </div>
      <div className="flex items-center gap-2">
        <Button variant="outline" onClick={() => navigate('/investigation')} className="h-10 border-border px-3 text-xs font-semibold"><Icon name="Search" className="mr-2 h-4 w-4"/>{t('Xem lại chứng cứ', 'Review evidence')}</Button>
        {isChapter1 && <Button variant={fast ? 'default' : 'outline'} onClick={() => setFast(v => !v)} className="h-10 px-3 text-xs font-semibold">{t('Tua nhanh', 'Fast')}</Button>}
      </div>
    </div>
    <nav aria-label="Các giai đoạn" className="grid gap-2" style={{ gridTemplateColumns: `repeat(${beatLabels.length}, minmax(0, 1fr))` }}>{beatLabels.map((label, index) => <div key={`${label}-${index}`} className={`border p-2 text-center text-xs ${index === beat ? 'border-primary bg-secondary text-primary' : 'border-border text-muted-foreground'}`}>{label}</div>)}</nav>
    <section className="dr-panel min-h-48 border border-border bg-card p-5 sm:p-8">
      <div className="mb-4 flex items-center gap-3"><span className="dr-truth-tag"><span>Nonstop Debate</span></span><h2 className="font-heading text-2xl font-bold">{beatLabels[beat]}</h2></div>
      {isChapter1 && moment && <p className="mb-3 text-xs text-muted-foreground"><span className="font-bold text-[#ff2d78]">TRUTH BULLET:</span> {t('Chọn manh mối đập đúng điểm mâu thuẫn.', 'Pick the evidence that breaks the contradiction.')}</p>}
      {beat === 0 && <p className="text-base leading-relaxed">{trial.moments_c[0].prompt_c}</p>}
      {moment && <><div className="mb-4 border-l-4 border-primary bg-secondary/60 p-4"><p className="text-[11px] font-bold uppercase tracking-widest text-primary">{t('Mâu thuẫn cần đập tan', 'Contradiction')}</p><p className="mt-2 text-base leading-relaxed">{moment.prompt_c}</p></div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t('Chọn vật chứng / Truth Bullet', 'Select evidence / Truth Bullet')}</p>
        <div className="grid gap-2 sm:grid-cols-2">{chapter.clues_c.map((clue, index) => {
          const picked = chosen.includes(index);
          return <Button key={clue[0]} variant="outline" className={`h-auto min-h-12 whitespace-normal py-3 text-left ${isChapter1 ? 'dr-bullet-frame' : 'border-border'} ${picked ? 'border-primary bg-primary/10' : ''}`} onClick={() => present(index)}><span className="mr-2 font-mono text-xs text-primary">[{index + 1}]</span>{clue[0]}</Button>;
        })}</div></>}
      {beat === conclusionBeat && <><div className="space-y-3"><p className="border-l-4 border-chart-2 bg-secondary/50 p-4 leading-relaxed">{trial.contradiction_c}</p><p className="leading-relaxed">{trial.conclusion_c}</p></div>
        {(trial.decisions_c || [{ label_c: 'Ghi nhận kết luận và tiếp tục', ending_c: 'normal' }]).map(decision => <Button key={decision.label_c} onClick={() => decide(decision)} className="mt-3 min-h-12 w-full whitespace-normal py-3">{decision.label_c}</Button>)}</>}
      {feedback && <p role="status" className={`mt-4 border-l-2 p-3 text-sm ${feedback.includes('chưa trả lời') || feedback.includes('does not answer') ? 'border-warning bg-secondary' : 'border-success bg-success-muted'}`}>{feedback}</p>}
      {outcomeSaved && <Button onClick={() => navigate('/aftermath')} className="mt-4 min-h-12 w-full">Xem hậu quả của lựa chọn</Button>}
      <div className="mt-5 flex flex-wrap gap-2">
        {beat === 0 && <Button onClick={() => { setBeat(1); setFeedback(''); }} className="min-h-12 flex-1">{t('Đưa chứng cứ ra đối chất', 'Present evidence')}</Button>}
        {isChapter1 && moment && fast && <Button onClick={skipBeatText} variant="outline" className="min-h-12 border-border">{t('Bỏ qua beat này', 'Skip this beat')}</Button>}
      </div>
    </section>
    <p className="text-xs text-muted-foreground">Vật chứng đã lưu: {save.clues_c.length}/5</p>
  </main>;
}
