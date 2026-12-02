import { redirect } from 'next/navigation';

/** As estatísticas do jogador agora vivem na página da conta. */
export default function Estatisticas() {
  redirect('/conta');
}
