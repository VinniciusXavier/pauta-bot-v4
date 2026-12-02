import { useEffect, useState } from 'react';
import type { AprendizadoBase, BotId, Estado } from '../types';

export interface SkillViva {
  id: string;
  bot: BotId | '*';
  papel: string;
  grava: 'licoes' | 'skill' | null;
  existe: boolean;
  descricao: string;
  atualizada: string | null;
  regras: { id: string; texto: string; fonte: string }[];
}

/** Regras que não moram em nenhuma skill (vêm do NeuroOS e das regras globais). */
const SO_DO_BOT_DESIGN = new Set(['w01', 'w09', 'c01', 'c02', 'c03', 'c04', 'c05', 'c06']);

/** Lê as skills reais pelo servidor local e recarrega sozinho quando um arquivo de skill muda. */
export function useSkillsVivas() {
  const [skills, setSkills] = useState<SkillViva[] | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [versao, setVersao] = useState(0);

  useEffect(() => {
    let vivo = true;
    fetch('/api/skills')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then((d: { skills: SkillViva[] }) => vivo && (setSkills(d.skills), setErro(null)))
      .catch((e) => vivo && setErro(String(e.message ?? e)));
    return () => {
      vivo = false;
    };
  }, [versao]);

  useEffect(() => {
    const hot = import.meta.hot;
    if (!hot) return;
    const recarregar = () => setVersao((v) => v + 1);
    hot.on('skills:mudou', recarregar);
    return () => hot.off?.('skills:mudou', recarregar);
  }, []);

  return { skills, erro, recarregar: () => setVersao((v) => v + 1) };
}

export async function gravarRegraNaSkill(skill: string, texto: string): Promise<string> {
  const r = await fetch('/api/skills/regra', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ skill, texto }) });
  const d = await r.json();
  if (!r.ok) throw new Error(d.erro ?? 'Falha ao gravar');
  return d.codigo;
}

/** Base que cada bot usa: regras lidas das skills agora + as que só existem no Bot Design. Sem servidor, usa a cópia salva. */
export function baseCompleta(estado: Estado, skills: SkillViva[] | null): AprendizadoBase[] {
  if (!skills) return estado.base;
  const pausadas = new Set(estado.pausadas ?? []);
  const vivas: AprendizadoBase[] = skills.flatMap((s) =>
    s.regras.map((r) => ({ id: r.id, bot: s.bot, regra: r.texto, fonte: r.fonte, ativo: !pausadas.has(r.id), skill: s.id })),
  );
  const manuais = estado.base.filter((b) => SO_DO_BOT_DESIGN.has(b.id) || b.fonte === 'adicionado à mão');
  return [...vivas, ...manuais];
}

export const ehDaSkill = (a: AprendizadoBase) => !!a.skill;
