
'use client';

import React, { useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import {
  Activity,
  ArrowUpRight,
  CalendarDays,
  ChevronRight,
  Crown,
  Goal,
  Search,
  Shield,
  Trophy,
  Users,
  RefreshCw,
  Zap,
  BarChart3,
} from 'lucide-react';

type AnyRecord = any;

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

const NAV = [
  'Overview',
  'Fixtures',
  'Standings',
  'Players',
  'Statistics',
  'Knockout',
];

function formatDate(value?: string) {
  if (!value) return 'TBD';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return 'TBD';

  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).toUpperCase();
}

function getStandings(data: AnyRecord[]) {
  if (!Array.isArray(data) || !data.length) return [];

  const first = data[0];

  const rows =
    first?.league?.standings?.[0] ??
    first?.league?.standings ??
    first?.standings ??
    data;

  return Array.isArray(rows) ? rows : [];
}

function getStats(player: AnyRecord) {
  return player?.statistics?.[0] || {};
}

function isFinished(match: AnyRecord) {
  return ['FT', 'AET', 'PEN'].includes(
    match?.fixture?.status?.short
  );
}


function getKnockoutRound(match: AnyRecord): string {
  const round = String(match?.league?.round || '').toLowerCase();

  if (/final/.test(round) && !/semi|quarter/.test(round)) return 'Final';
  if (/semi|1\/2/.test(round)) return 'Semi-finals';
  if (/quarter|1\/4|round of 8/.test(round)) return 'Quarter-finals';
  if (/round of 16|1\/8/.test(round)) return 'Round of 16';
  if (/play.?offs?/.test(round)) return 'Play-offs';

  return '';
}

function isKnockout(match: AnyRecord) {
  return Boolean(getKnockoutRound(match));
}


function SectionTitle({
  eyebrow,
  title,
  right,
}: {
  eyebrow: string;
  title: string;
  right?: ReactNode;
}) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        <div className="text-[11px] font-extrabold tracking-[.22em] text-[#c7ff3d]">
          {eyebrow}
        </div>
        <h1 className="display mt-2 text-4xl font-black md:text-5xl">
          {title}
        </h1>
      </div>
      {right}
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="rounded-xl border border-dashed border-white/10 p-10 text-center text-sm text-white/45">
      {message}
    </div>
  );
}

function TeamCrest({
  logo,
  name,
  size = 34,
}: {
  logo?: string;
  name?: string;
  size?: number;
}) {
  return (
    <div
      className="relative flex shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[.055] p-1"
      style={{ width: size, height: size }}
    >
      <Shield size={size * 0.55} className="text-white/30" />
      {logo && (
        <img
          src={logo}
          alt={`${name || 'Team'} crest`}
          className="absolute inset-0 h-full w-full object-contain p-1"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
        />
      )}
    </div>
  );
}

function PlayerAvatar({
  photo,
  name,
  size = 48,
}: {
  photo?: string;
  name?: string;
  size?: number;
}) {
  const [failed, setFailed] = useState(false);

  const initials = (name || 'PL')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  return (
    <div
      className="relative shrink-0 overflow-hidden rounded-full border-2 border-[#c7ff3d]/30 bg-white/[.08] shadow-lg"
      style={{ width: size, height: size }}
    >
      {photo && !failed ? (
        <img
          src={photo}
          alt={name || 'Football player'}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full rounded-full object-cover object-top"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center text-sm font-black text-[#c7ff3d]">
          {initials}
        </div>
      )}
    </div>
  );
}

function FixtureList({ matches }: { matches: AnyRecord[] }) {
  if (!matches.length) {
    return <EmptyState message="No fixtures available in this dataset." />;
  }

  return (
    <div className="glass overflow-hidden rounded-2xl">
      {matches.map((match, index) => {
        const status = match.fixture?.status?.short || 'TBD';
        const finished = isFinished(match);
        const home = match.teams?.home;
        const away = match.teams?.away;

        return (
          <div
            key={match.fixture?.id || index}
            className="grid grid-cols-[65px_minmax(0,1fr)_76px_minmax(0,1fr)] items-center gap-2 border-b border-white/[.07] px-3 py-5 last:border-0 sm:grid-cols-[100px_minmax(0,1fr)_90px_minmax(0,1fr)_135px] sm:gap-4 sm:px-5"
          >
            <div className="text-[10px] leading-5 text-white/45 sm:text-xs">
              {formatDate(match.fixture?.date)}
              <div className={finished ? 'font-bold text-[#c7ff3d]' : 'text-white/40'}>
                {status}
              </div>
            </div>

            <div className="flex min-w-0 items-center justify-end gap-2 sm:gap-3">
              <span className="truncate text-right text-xs font-bold sm:text-sm">
                {home?.name || 'Home'}
              </span>
              <TeamCrest logo={home?.logo} name={home?.name} size={32} />
            </div>

            <div className="flex h-11 min-w-[76px] items-center justify-center gap-1 whitespace-nowrap rounded-xl bg-white/[.08] px-2 text-base font-black tabular-nums sm:min-w-[90px] sm:text-lg">
              <span>{match.goals?.home ?? '–'}</span>
              <span className="text-white/35">:</span>
              <span>{match.goals?.away ?? '–'}</span>
            </div>

            <div className="flex min-w-0 items-center justify-start gap-2 sm:gap-3">
              <TeamCrest logo={away?.logo} name={away?.name} size={32} />
              <span className="truncate text-xs font-bold sm:text-sm">
                {away?.name || 'Away'}
              </span>
            </div>

            <div className="hidden text-right text-[10px] text-white/40 sm:block">
              {match.league?.round || 'UEFA Champions League'}
            </div>
          </div>
        );
      })}
    </div>
  );
}


function KnockoutRoundMatchCard({ match }: { match: AnyRecord }) {
  const home = match.teams?.home;
  const away = match.teams?.away;
  const finished = isFinished(match);

  const homeGoals = match.goals?.home;
  const awayGoals = match.goals?.away;

  const hasScore = homeGoals !== null && awayGoals !== null &&
    homeGoals !== undefined && awayGoals !== undefined;

  const homeWinner = finished && hasScore && homeGoals > awayGoals;
  const awayWinner = finished && hasScore && awayGoals > homeGoals;

  const status = match.fixture?.status?.short || 'NS';
  const statusLabel = finished
    ? status === 'PEN' ? 'PENALTIES' : 'FULL TIME'
    : status === 'NS' ? 'UPCOMING' : match.fixture?.status?.long || 'LIVE';

  return (
    <article className="rounded-2xl border border-white/10 bg-[#151a17] p-4 transition hover:border-[#c7ff3d]/35 hover:bg-[#1b211c]">
      <div className="mb-4 flex items-center justify-between gap-2">
        <span className="text-[10px] font-bold tracking-wider text-white/40">
          {formatDate(match.fixture?.date)}
        </span>
        <span className={`rounded-full px-2.5 py-1 text-[9px] font-extrabold tracking-wider ${
          finished
            ? 'bg-[#c7ff3d]/10 text-[#c7ff3d]'
            : status === 'NS'
              ? 'bg-white/[.07] text-white/50'
              : 'bg-red-500/10 text-red-300'
        }`}>
          {statusLabel}
        </span>
      </div>

      <div className="space-y-3">
        {[{ team: home, score: homeGoals, winner: homeWinner },
          { team: away, score: awayGoals, winner: awayWinner }].map((item, index) => (
          <div key={item.team?.id || index}
            className={`flex items-center gap-3 rounded-xl p-2 ${
              item.winner ? 'bg-[#c7ff3d]/[.07]' : ''
            }`}>
            <TeamCrest
              logo={item.team?.logo}
              name={item.team?.name}
              size={38}
            />
            <div className="min-w-0 flex-1">
              <div className={`truncate text-sm font-bold ${
                item.winner ? 'text-[#c7ff3d]' : 'text-white'
              }`}>
                {item.team?.name || 'To be determined'}
              </div>
              {item.winner && (
                <div className="mt-0.5 text-[9px] font-bold tracking-wider text-[#c7ff3d]/70">
                  ADVANCED
                </div>
              )}
            </div>
            <div className="min-w-7 text-right text-xl font-black tabular-nums">
              {hasScore ? item.score : '–'}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-white/[.07] pt-3">
        <span className="truncate text-[10px] text-white/35">
          {match.fixture?.venue?.name || 'UEFA Champions League'}
        </span>
        <span className="text-[10px] font-bold text-white/45">
          {match.fixture?.status?.elapsed
            ? `${match.fixture.status.elapsed}'`
            : status === 'NS' ? 'NOT STARTED' : ''}
        </span>
      </div>
    </article>
  );
}

function KnockoutBoard({ matches }: { matches: AnyRecord[] }) {
  const stages = [
    { name: 'Play-offs', description: 'Qualifying knockout matches' },
    { name: 'Round of 16', description: '16 teams compete for 8 places' },
    { name: 'Quarter-finals', description: 'The final 8 teams' },
    { name: 'Semi-finals', description: 'The final 4 teams' },
    { name: 'Final', description: 'The championship match' },
  ];

  const [selected, setSelected] = useState('All rounds');

  const availableStages = stages.filter(stage =>
    matches.some(match => getKnockoutRound(match) === stage.name)
  );

  const visibleMatches = matches.filter(match =>
    selected === 'All rounds' ||
    getKnockoutRound(match) === selected
  );

  const completed = matches.filter(isFinished).length;
  const upcoming = matches.length - completed;

  return (
    <div className="space-y-6">

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-white/[.035] p-4">
          <div className="text-2xl font-black">{matches.length}</div>
          <div className="mt-1 text-[10px] font-bold tracking-widest text-white/40">
            TOTAL MATCHES
          </div>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/[.035] p-4">
          <div className="text-2xl font-black text-[#c7ff3d]">{completed}</div>
          <div className="mt-1 text-[10px] font-bold tracking-widest text-white/40">
            COMPLETED
          </div>
        </div>
        <div className="col-span-2 rounded-2xl border border-white/10 bg-white/[.035] p-4 sm:col-span-1">
          <div className="text-2xl font-black">{upcoming}</div>
          <div className="mt-1 text-[10px] font-bold tracking-widest text-white/40">
            UPCOMING / LIVE
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/[.025] p-4">
        <div className="mb-3 text-xs font-extrabold tracking-widest text-white/50">
          SELECT A ROUND
        </div>
        <div className="flex flex-wrap gap-2">
          {['All rounds', ...availableStages.map(stage => stage.name)].map(stage => (
            <button
              key={stage}
              onClick={() => setSelected(stage)}
              className={`rounded-xl border px-4 py-2.5 text-xs font-bold transition ${
                selected === stage
                  ? 'border-[#c7ff3d] bg-[#c7ff3d] text-black'
                  : 'border-white/10 bg-white/[.04] text-white/60 hover:border-white/30 hover:text-white'
              }`}
            >
              {stage}
            </button>
          ))}
        </div>
      </div>

      {stages
        .filter(stage => visibleMatches.some(
          match => getKnockoutRound(match) === stage.name
        ))
        .map(stage => {
          const roundMatches = visibleMatches
            .filter(match => getKnockoutRound(match) === stage.name)
            .sort((a, b) =>
              new Date(a.fixture?.date || 0).getTime() -
              new Date(b.fixture?.date || 0).getTime()
            );

          return (
            <section key={stage.name} className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
                <div>
                  <div className="text-[10px] font-extrabold tracking-[.2em] text-[#c7ff3d]">
                    KNOCKOUT STAGE
                  </div>
                  <h2 className="mt-1 text-2xl font-black">{stage.name}</h2>
                  <p className="mt-1 text-xs text-white/40">
                    {stage.description}
                  </p>
                </div>
                <span className="rounded-full bg-white/[.06] px-3 py-2 text-[10px] font-bold text-white/60">
                  {roundMatches.length} MATCHES
                </span>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {roundMatches.map(match => (
                  <KnockoutRoundMatchCard
                    key={match.fixture?.id}
                    match={match}
                  />
                ))}
              </div>
            </section>
          );
        })}

      {!visibleMatches.length && (
        <EmptyState message="No matches are available for this round." />
      )}
    </div>
  );
}

function KnockoutMatchCard({ match, isFinal = false }: { match: AnyRecord; isFinal?: boolean }) {
  const home = match.teams?.home;
  const away = match.teams?.away;
  const finished = isFinished(match);

  return (
    <div className={`w-[118px] shrink-0 rounded-xl border p-3 ${
      isFinal
        ? 'border-[#c7ff3d]/50 bg-[#c7ff3d]/[.08]'
        : 'border-white/15 bg-[#202020]'
    }`}>
      <div className="flex items-center justify-between gap-2">
        <TeamCrest logo={home?.logo} name={home?.name} size={27} />
        <TeamCrest logo={away?.logo} name={away?.name} size={27} />
      </div>

      <div className="mt-2 grid grid-cols-2 gap-2 text-center text-xs font-bold">
        <span className="truncate">{home?.code || home?.name?.slice(0, 3)?.toUpperCase() || 'TBD'}</span>
        <span className="truncate">{away?.code || away?.name?.slice(0, 3)?.toUpperCase() || 'TBD'}</span>
      </div>

      <div className="mt-1 flex justify-center gap-3 text-lg font-black tabular-nums">
        <span>{match.goals?.home ?? '-'}</span>
        <span className="text-white/40">-</span>
        <span>{match.goals?.away ?? '-'}</span>
      </div>

      {finished && (
        <div className="mt-1 text-center text-[9px] font-bold text-[#c7ff3d]">
          {match.fixture?.status?.short === 'PEN' ? 'PENALTIES' : 'FINAL'}
        </div>
      )}
    </div>
  );
}

function KnockoutBracket({ matches }: { matches: AnyRecord[] }) {
  const rounds = [
    { label: 'PLAY-OFFS', test: /play[- ]?offs?/i },
    { label: 'ROUND OF 16', test: /round of 16/i },
    { label: 'QUARTER-FINALS', test: /quarter[- ]?finals?/i },
    { label: 'SEMI-FINALS', test: /semi[- ]?finals?/i },
  ];

  const grouped = rounds.map((round) => ({
    ...round,
    matches: matches.filter((m) =>
      round.test.test(String(m.league?.round || ''))
    ),
  }));

  const finalMatch = matches.find((m) =>
    /\bfinal\b/i.test(String(m.league?.round || '')) &&
    !/semi|quarter/i.test(String(m.league?.round || ''))
  );

  const leftRounds = grouped.map((round) => ({
    ...round,
    matches: round.matches.slice(0, Math.ceil(round.matches.length / 2)),
  }));

  const rightRounds = grouped.map((round) => ({
    ...round,
    matches: round.matches.slice(Math.ceil(round.matches.length / 2)),
  }));

  const champion = finalMatch && isFinished(finalMatch)
    ? (finalMatch.goals?.home > finalMatch.goals?.away
        ? finalMatch.teams?.home?.name
        : finalMatch.goals?.away > finalMatch.goals?.home
          ? finalMatch.teams?.away?.name
          : 'Winner decided by penalties')
    : null;

  const renderRound = (round: typeof grouped[number], reverse = false) => (
    <div className="flex min-w-[145px] flex-col justify-around gap-5">
      <div className="mb-3 text-center text-[10px] font-extrabold tracking-widest text-white/40">
        {round.label}
      </div>
      {round.matches.map((match, index) => (
        <div key={match.fixture?.id || `${round.label}-${index}`}
          className="relative flex items-center">
          <KnockoutMatchCard match={match} />
          <div className={`absolute top-1/2 h-px w-7 bg-white/35 ${
            reverse ? 'right-full' : 'left-full'
          }`} />
        </div>
      ))}
    </div>
  );

  return (
    <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#171717] p-6">
      <div className="flex min-w-[1150px] items-stretch justify-between gap-5">

        {/* LEFT SIDE */}
        <div className="flex flex-1 items-stretch justify-around gap-4">
          {leftRounds.map((round, index) => (
            <React.Fragment key={round.label}>
              {renderRound(round)}
            </React.Fragment>
          ))}
        </div>

        {/* CENTRE FINAL */}
        <div className="flex w-[180px] shrink-0 flex-col items-center justify-center border-x border-white/10 px-4 text-center">
          <Trophy size={76} className="mb-4 text-[#c7ff3d]" />
          <div className="text-[10px] font-bold tracking-[.2em] text-[#c7ff3d]">
            UEFA CHAMPIONS LEAGUE
          </div>
          <div className="mt-2 text-xl font-black">
            {champion || 'THE FINAL'}
          </div>
          <div className="mb-5 text-[10px] tracking-widest text-white/40">
            {champion ? 'CHAMPION' : 'FINAL'}
          </div>

          {finalMatch ? (
            <KnockoutMatchCard match={finalMatch} isFinal />
          ) : (
            <div className="rounded-xl border border-white/15 p-4 text-xs text-white/40">
              Final not available
            </div>
          )}
        </div>

        {/* RIGHT SIDE */}
        <div className="flex flex-1 items-stretch justify-around gap-4">
          {rightRounds.slice().reverse().map((round) => (
            <React.Fragment key={round.label}>
              {renderRound(round, true)}
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const [active, setActive] = useState('Overview');

  const [fixtures, setFixtures] = useState<AnyRecord[]>([]);
  const [table, setTable] = useState<AnyRecord[]>([]);
  const [scorers, setScorers] = useState<AnyRecord[]>([]);
  const [assists, setAssists] = useState<AnyRecord[]>([]);

  const [season, setSeason] = useState('Unknown');
  const [updated, setUpdated] = useState<string | null>(null);

  const [online, setOnline] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [fixtureFilter, setFixtureFilter] = useState('All');
  const [search, setSearch] = useState('');

  async function loadData() {
    setLoading(true);
    setError('');

    try {
      const [
        healthResponse,
        fixturesResponse,
        standingsResponse,
        scorersResponse,
        assistsResponse,
      ] = await Promise.all([
        fetch(`${API}/health`, { cache: 'no-store' }),
        fetch(`${API}/api/fixtures`, { cache: 'no-store' }),
        fetch(`${API}/api/standings`, { cache: 'no-store' }),
        fetch(`${API}/api/top_scorers`, { cache: 'no-store' }),
        fetch(`${API}/api/top_assists`, { cache: 'no-store' }),
      ]);

      if (
        !fixturesResponse.ok ||
        !standingsResponse.ok ||
        !scorersResponse.ok ||
        !assistsResponse.ok
      ) {
        throw new Error('One or more API resources could not be loaded.');
      }

      const [
        health,
        fixtureResult,
        standingsResult,
        scorerResult,
        assistResult,
      ] = await Promise.all([
        healthResponse.ok
          ? healthResponse.json()
          : Promise.resolve(null),
        fixturesResponse.json(),
        standingsResponse.json(),
        scorersResponse.json(),
        assistsResponse.json(),
      ]);

      const fixtureData =
        fixtureResult?.payload || fixtureResult?.data || [];

      const standingsData =
        standingsResult?.payload || standingsResult?.data || [];

      const scorerData =
        scorerResult?.payload || scorerResult?.data || [];

      const assistData =
        assistResult?.payload || assistResult?.data || [];

      setFixtures(Array.isArray(fixtureData) ? fixtureData : []);
      setTable(getStandings(standingsData));
      setScorers(Array.isArray(scorerData) ? scorerData : []);
      setAssists(Array.isArray(assistData) ? assistData : []);

      setSeason(String(health?.season ?? 'Unknown'));

      const timestamps = [
        fixtureResult?.updated_at,
        standingsResult?.updated_at,
        scorerResult?.updated_at,
        assistResult?.updated_at,
      ].filter(Boolean).sort();

      setUpdated(timestamps[timestamps.length - 1] || null);
      setOnline(true);
    } catch (err) {
      setOnline(false);
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to connect to the API.'
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const filteredFixtures = useMemo(() => {
    let result = [...fixtures];

    if (fixtureFilter === 'Results') {
      result = result.filter(isFinished);
    } else if (fixtureFilter === 'Upcoming') {
      result = result.filter((match) => !isFinished(match));
    }

    if (search.trim()) {
      const term = search.toLowerCase();

      result = result.filter((match) =>
        `${match.teams?.home?.name || ''} ${match.teams?.away?.name || ''}`
          .toLowerCase()
          .includes(term)
      );
    }

    return result;
  }, [fixtures, fixtureFilter, search]);

  const filteredScorers = scorers.filter((player) =>
    String(player.player?.name || '')
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const filteredAssists = assists.filter((player) =>
    String(player.player?.name || '')
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const knockoutMatches = fixtures.filter(isKnockout);

  function goTo(section: string) {
    setActive(section);
    setSearch('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <main className="min-h-screen grid-bg">
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@600;700;800;900&display=swap');
        .uvcl-wordmark {
          font-family: 'Orbitron', sans-serif;
          font-size: clamp(1.55rem, 2.2vw, 2rem);
          font-weight: 900;
          letter-spacing: -.075em;
          line-height: .95;
          background: linear-gradient(105deg,#fff 0%,#dbeafe 28%,#c7ff3d 62%,#fff 100%);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          text-shadow: 0 0 24px rgba(199,255,61,.12);
        }
        .uvcl-submark {
          font-family: 'Orbitron', sans-serif;
          font-size: 7px;
          font-weight: 600;
          letter-spacing: .19em;
          line-height: 1.2;
          color: rgba(255,255,255,.56);
          white-space: nowrap;
        }
        .psg-gallery-card img { transition: transform .65s cubic-bezier(.2,.7,.2,1); }
        .psg-gallery-card:hover img { transform: scale(1.055); }
      `}</style>
      <header className="sticky top-0 z-30 border-b border-white/10 bg-black/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-4 px-5 py-4 lg:px-10">
          <button
            onClick={() => goTo('Overview')}
            className="flex items-center gap-3 text-left"
          >
            <div className="flex h-14 w-14 shrink-0 items-center justify-center">
              <img
                src="/uvball-logo.png"
                alt="UVCL logo"
                className="h-full w-full object-contain"
              />
            </div>

            <div className="flex flex-col items-start justify-center gap-1">
              <span className="uvcl-wordmark">UVCL</span>
              <span className="uvcl-submark">FOOTBALL INTELLIGENCE</span>
            </div>
          </button>

          <nav className="flex flex-wrap items-center gap-x-5 gap-y-3 md:gap-x-7">
            {NAV.map((item) => (
              <button
                key={item}
                onClick={() => goTo(item)}
                className={`text-[11px] font-bold transition md:text-xs ${active === item
                    ? 'text-[#c7ff3d]'
                    : 'text-white/55 hover:text-white'
                  }`}
              >
                {item.toUpperCase()}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-[10px] text-white/55 sm:flex">
              <span
                className={`h-2 w-2 rounded-full ${online ? 'bg-[#c7ff3d]' : 'bg-amber-400'
                  }`}
              />
              {online ? 'DATA CONNECTED' : 'DATA OFFLINE'}
            </div>

            <button
              onClick={loadData}
              title="Refresh data"
              className="rounded-lg border border-white/10 p-2.5 text-white/60 transition hover:text-[#c7ff3d]"
            >
              <RefreshCw
                size={17}
                className={loading ? 'animate-spin' : ''}
              />
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1600px] px-5 py-8 lg:px-10 lg:py-12">
        {error && (
          <div className="mb-6 rounded-xl border border-amber-400/30 bg-amber-400/5 p-4 text-sm text-amber-200">
            {error} — Check that your backend is running at {API}.
          </div>
        )}

        {loading && (
          <div className="mb-6 text-xs tracking-widest text-[#c7ff3d]">
            LOADING UVCL DATA...
          </div>
        )}

        {/* OVERVIEW */}

        {active === 'Overview' && (
          <>
            <section className="relative overflow-hidden rounded-[28px] border border-[#c7ff3d]/20 bg-gradient-to-br from-[#172116] via-[#0b1110] to-[#090b0d] p-7 md:p-12">
              <div className="absolute -right-16 -top-24 h-80 w-80 rounded-full bg-[#c7ff3d]/10 blur-[90px]" />

              <div className="relative max-w-3xl">
                <div className="mb-5 flex flex-wrap items-center gap-3">
                  <span className="pill rounded-full px-3 py-1.5 text-[10px] font-bold tracking-[.2em]">
                    THE ROAD TO THE FINAL
                  </span>

                  <span className="text-[10px] tracking-widest text-white/40">
                    DATA SEASON: {season}
                  </span>
                </div>

                <h1 className="display text-6xl font-black leading-[.88] tracking-tight md:text-8xl">
                  ONE SEASON.
                  <br />
                  <span className="text-[#c7ff3d]">
                    ONE CHAMPION.
                  </span>
                </h1>

                <p className="mt-6 max-w-xl text-sm leading-7 text-white/55">
                  Every fixture. Every moment. Every number.
                  Follow the UEFA Champions League journey.
                </p>

                <div className="mt-8 flex flex-wrap gap-3">
                  <button
                    onClick={() => goTo('Fixtures')}
                    className="flex items-center gap-2 rounded-xl bg-[#c7ff3d] px-5 py-3 text-xs font-extrabold text-black"
                  >
                    EXPLORE FIXTURES
                    <ArrowUpRight size={15} />
                  </button>

                  <button
                    onClick={() => goTo('Standings')}
                    className="rounded-xl border border-white/15 px-5 py-3 text-xs font-bold text-white/80"
                  >
                    VIEW TABLE
                  </button>
                </div>
              </div>

              <div className="pointer-events-none absolute bottom-0 right-8 hidden h-full items-end md:flex">
                <div className="display text-[220px] font-black leading-none text-white/[.035]">
                  UCL
                </div>
              </div>
            </section>

            {/* PSG 2024–25 EUROPEAN CHAMPIONS MOMENTS */}
            <section className="psg-spotlight relative mt-7 overflow-hidden rounded-[28px] border border-[#c7ff3d]/20 bg-[linear-gradient(118deg,#172116_0%,#101713_42%,#0c1110_72%,#090b0d_100%)] p-6 md:p-9">
              <div className="pointer-events-none absolute -right-16 -top-20 h-80 w-80 rounded-full bg-[#c7ff3d]/10 blur-[100px]" />
              <div className="pointer-events-none absolute -bottom-24 left-1/3 h-72 w-72 rounded-full bg-emerald-500/10 blur-[100px]" />
              <div className="relative z-10">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <div className="mb-3 text-[10px] font-extrabold tracking-[.25em] text-[#c7ff3d]">PARIS SAINT-GERMAIN · 2024–25</div>
                    <h2 className="display text-3xl font-black md:text-5xl">CHAMPIONS <span className="text-[#c7ff3d]">OF</span> EUROPE.</h2>
                    <p className="mt-3 max-w-2xl text-sm leading-6 text-white/60">Relive PSG’s historic first UEFA Champions League title, sealed with a 5–0 victory over Inter in Munich on 31 May 2025.</p>
                  </div>
                  <div className="rounded-2xl border border-[#c7ff3d]/20 bg-black/30 px-6 py-4 text-center backdrop-blur-xl">
                    <div className="display text-3xl font-black tracking-tight text-[#c7ff3d]">5–0</div>
                    <div className="mt-1 text-[9px] font-extrabold tracking-[.2em] text-white/50">UCL FINAL · PSG vs INTER</div>
                  </div>
                </div>
                <div className="mt-7 grid gap-4 md:grid-cols-3">
                  {[
                    {src:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSaYosJgQzHn6vrthmgPqKagy9qYpQC01PB_5AwG9bXxA&s=10',title:'THE CAPTAIN & THE CUP',desc:'Marquinhos celebrates with the Champions League trophy.'},
                    {src:'https://i.ytimg.com/vi/1m6neeVn18o/maxresdefault.jpg',title:'CHAMPIONS OF EUROPE',desc:'The trophy lift after PSG’s historic final victory.'},
                    {src:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQAE89ysu-QinnJzdpTJJ7KE4SrQBOwbIuWeUQe83aWHGLN788Galr54VwH&s=10',title:'A NIGHT TO REMEMBER',desc:'Paris celebrates its first European crown.'},
                  ].map((moment,i)=>(
                    <a key={moment.title} className="psg-gallery-card group overflow-hidden rounded-2xl border border-white/10 bg-white/[.035] transition duration-300 hover:border-[#c7ff3d]/35 hover:bg-[#c7ff3d]/[.035]" href="https://www.espn.in/football/match/_/gameId/733620/internazionale-paris-saint-germain" target="_blank" rel="noreferrer">
                      <div className="relative h-48 overflow-hidden">
                        <img src={moment.src} alt={moment.title} loading="lazy" className="h-full w-full object-cover" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
                        <span className="absolute bottom-3 left-3 rounded-md border border-[#c7ff3d]/25 bg-black/70 px-2 py-1 text-[9px] font-black tracking-wider text-[#c7ff3d]">0{i+1}</span>
                      </div>
                      <div className="p-4"><h3 className="text-xs font-extrabold tracking-wider text-white">{moment.title}</h3><p className="mt-2 text-[11px] leading-5 text-white/50">{moment.desc}</p></div>
                    </a>
                  ))}
                </div>
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                  <span className="text-[9px] tracking-wider text-white/35">PHOTO CREDIT: ASSOCIATED PRESS · OPENS ORIGINAL GALLERY</span>
                  <a href="https://www.psg.fr/en/content/photos-from-the-incredible-champions-league-final-against-inter-milan" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-lg border border-[#c7ff3d]/25 bg-[#c7ff3d]/[.08] px-4 py-2.5 text-[10px] font-extrabold tracking-wider text-[#c7ff3d] transition hover:bg-[#c7ff3d]/15">VIEW PHOTO GALLERY <ArrowUpRight size={13}/></a>
                </div>
              </div>
            </section>

            <section className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[
                {
                  label: 'MATCHES TRACKED',
                  value: fixtures.length,
                  icon: CalendarDays,
                },
                {
                  label: 'CLUBS IN TABLE',
                  value: table.length,
                  icon: Shield,
                },
                {
                  label: 'TOP SCORER',
                  value: scorers[0]?.player?.name || '—',
                  icon: Goal,
                },
                {
                  label: 'TOP ASSISTS',
                  value: assists[0]?.player?.name || '—',
                  icon: Users,
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="glass rounded-2xl p-5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold tracking-[.18em] text-white/45">
                      {item.label}
                    </span>
                    <item.icon size={19} className="text-[#c7ff3d]" />
                  </div>

                  <div className="display mt-3 truncate text-3xl font-bold">
                    {item.value}
                  </div>
                </div>
              ))}
            </section>

            <section className="mt-10 grid gap-6 lg:grid-cols-[1.45fr_1fr]">
              <div className="glass rounded-2xl p-5 md:p-7">
                <SectionTitle
                  eyebrow="THE CALENDAR"
                  title="Fixtures & results"
                  right={
                    <button
                      onClick={() => goTo('Fixtures')}
                      className="text-[11px] font-bold text-white/50 hover:text-[#c7ff3d]"
                    >
                      ALL MATCHES →
                    </button>
                  }
                />

                <FixtureList matches={fixtures.slice(0, 5)} />
              </div>

              <div className="glass rounded-2xl p-5 md:p-7">
                <SectionTitle
                  eyebrow="PLAYER WATCH"
                  title="Golden Boot"
                />

                {scorers.slice(0, 5).map((player, index) => {
                  const stats = getStats(player);

                  return (
                    <div
                      key={player.player?.id || index}
                      className="flex items-center gap-3 border-t border-white/[.07] py-4"
                    >
                      <span className="display w-8 text-xl font-bold text-white/25">
                        {String(index + 1).padStart(2, '0')}
                      </span>


                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <PlayerAvatar
                          photo={player.player?.photo}
                          name={player.player?.name}
                          size={46}
                        />

                        <div className="min-w-0 flex-1">
                          <div className="truncate text-sm font-bold">
                            {player.player?.name}
                          </div>
                          <div className="text-[11px] text-white/40">
                            {stats.team?.name}
                          </div>
                        </div>
                      </div>


                      <div className="display text-3xl font-black text-[#c7ff3d]">
                        {stats.goals?.total ?? 0}
                      </div>
                    </div>
                  );
                })}

                <button
                  onClick={() => goTo('Players')}
                  className="mt-4 w-full rounded-xl border border-white/10 py-3 text-xs font-bold text-white/60 transition hover:border-[#c7ff3d]/40 hover:text-[#c7ff3d]"
                >
                  PLAYER STATISTICS →
                </button>
              </div>
            </section>
          </>
        )}

        {/* FIXTURES */}

        {active === 'Fixtures' && (
          <section>
            <SectionTitle
              eyebrow="MATCH CENTRE"
              title="Fixtures & results"
              right={
                <span className="text-xs text-white/40">
                  {filteredFixtures.length} MATCHES
                </span>
              }
            />

            <div className="mb-6 flex flex-wrap gap-3">
              {['All', 'Upcoming', 'Results'].map((filter) => (
                <button
                  key={filter}
                  onClick={() => setFixtureFilter(filter)}
                  className={`rounded-lg px-4 py-2.5 text-xs font-bold ${fixtureFilter === filter
                      ? 'bg-[#c7ff3d] text-black'
                      : 'border border-white/10 text-white/60 hover:text-white'
                    }`}
                >
                  {filter}
                </button>
              ))}

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search clubs..."
                className="min-w-[180px] flex-1 rounded-lg border border-white/10 bg-black/30 px-4 py-2.5 text-xs outline-none focus:border-[#c7ff3d]/50"
              />
            </div>

            <FixtureList matches={filteredFixtures} />
          </section>
        )}

        {/* STANDINGS */}

        {active === 'Standings' && (
          <section>
            <SectionTitle
              eyebrow="UEFA CHAMPIONS LEAGUE"
              title="League standings"
              right={
                <span className="rounded-full border border-[#c7ff3d]/20 bg-[#c7ff3d]/5 px-4 py-2 text-xs font-bold text-[#c7ff3d]">
                  {table.length} CLUBS
                </span>
              }
            />

            <div className="glass overflow-hidden rounded-2xl">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-white/10 bg-white/[.035] text-[11px] font-extrabold tracking-[.16em] text-white/45">
                      <th className="px-6 py-5">POS</th>
                      <th className="px-5 py-5">CLUB</th>
                      <th className="px-4 py-5 text-center">MP</th>
                      <th className="px-4 py-5 text-center">W</th>
                      <th className="px-4 py-5 text-center">D</th>
                      <th className="px-4 py-5 text-center">L</th>
                      <th className="px-4 py-5 text-center">GD</th>
                      <th className="px-6 py-5 text-center">PTS</th>
                    </tr>
                  </thead>

                  <tbody>
                    {table.map((row, index) => (
                      <tr
                        key={row.team?.id || index}
                        className="group border-b border-white/[.07] transition-colors last:border-0 hover:bg-[#c7ff3d]/[.045]"
                      >
                        <td className="px-6 py-5">
                          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/[.055] text-base font-black text-[#c7ff3d]">
                            {row.rank ?? index + 1}
                          </span>
                        </td>

                        <td className="px-5 py-5">
                          <div className="flex items-center gap-4">
                            <TeamCrest
                              logo={row.team?.logo}
                              name={row.team?.name}
                              size={42}
                            />

                            <span className="text-[15px] font-extrabold tracking-tight text-white transition-colors group-hover:text-[#c7ff3d] md:text-base">
                              {row.team?.name || 'Unknown club'}
                            </span>
                          </div>
                        </td>

                        <td className="px-4 py-5 text-center text-sm font-semibold tabular-nums text-white/70">
                          {row.all?.played ?? '—'}
                        </td>

                        <td className="px-4 py-5 text-center text-sm font-semibold tabular-nums text-emerald-400">
                          {row.all?.win ?? '—'}
                        </td>

                        <td className="px-4 py-5 text-center text-sm font-semibold tabular-nums text-white/65">
                          {row.all?.draw ?? '—'}
                        </td>

                        <td className="px-4 py-5 text-center text-sm font-semibold tabular-nums text-red-400">
                          {row.all?.lose ?? '—'}
                        </td>

                        <td
                          className={`px-4 py-5 text-center text-sm font-bold tabular-nums ${(row.goalsDiff ?? 0) > 0
                              ? 'text-emerald-400'
                              : (row.goalsDiff ?? 0) < 0
                                ? 'text-red-400'
                                : 'text-white/55'
                            }`}
                        >
                          {(row.goalsDiff ?? 0) > 0 ? '+' : ''}
                          {row.goalsDiff ?? '—'}
                        </td>

                        <td className="px-6 py-5 text-center">
                          <span className="inline-flex min-w-14 items-center justify-center rounded-lg bg-[#c7ff3d]/10 px-3 py-2 text-xl font-black tabular-nums text-[#c7ff3d]">
                            {row.points ?? '—'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {!table.length && (
                <div className="p-10 text-center text-sm text-white/45">
                  No standings data available.
                </div>
              )}
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-[11px] text-white/40">
              <span>
                MP: Matches Played · GD: Goal Difference · PTS: Points
              </span>
              <span>DATA SEASON: {season}</span>
            </div>
          </section>
        )}

        {/* PLAYERS */}

        {active === 'Players' && (
          <section>
            <SectionTitle
              eyebrow="PLAYER PERFORMANCE"
              title="Player rankings"
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search players..."
              className="mb-6 w-full rounded-xl border border-white/10 bg-black/30 px-5 py-3 text-sm outline-none focus:border-[#c7ff3d]/50"
            />

            <div className="grid gap-6 lg:grid-cols-2">
              {[
                {
                  title: 'Golden Boot',
                  list: filteredScorers,
                  metric: 'goals',
                  label: 'GOALS',
                },
                {
                  title: 'Assist Leaders',
                  list: filteredAssists,
                  metric: 'assists',
                  label: 'ASSISTS',
                },
              ].map((group) => (
                <div
                  key={group.title}
                  className="glass rounded-2xl p-5 md:p-7"
                >
                  <SectionTitle
                    eyebrow="PLAYER WATCH"
                    title={group.title}
                  />

                  {group.list.map((player, index) => {
                    const stats = getStats(player);

                    return (
                      <div
                        key={player.player?.id || index}
                        className="flex items-center gap-4 border-t border-white/[.07] py-5"
                      >
                        <span className="display w-8 text-xl font-bold text-white/25">
                          {String(index + 1).padStart(2, '0')}
                        </span>


                        <div className="flex min-w-0 flex-1 items-center gap-3">
                          <PlayerAvatar
                            photo={player.player?.photo}
                            name={player.player?.name}
                            size={54}
                          />

                          <div className="min-w-0 flex-1">
                            <div className="truncate text-base font-bold">
                              {player.player?.name || 'Unknown player'}
                            </div>
                            <div className="mt-1 text-xs text-white/40">
                              {stats.team?.name || 'Unknown club'}
                            </div>
                          </div>
                        </div>


                        <div className="text-right">
                          <div className="display text-3xl font-black text-[#c7ff3d]">
                            {group.metric === 'assists'
  ? stats.goals?.assists ?? 0
  : stats.goals?.total ?? 0}
                          </div>
                          <div className="text-[10px] font-bold tracking-widest text-white/35">
                            {group.label}
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  {!group.list.length && (
                    <EmptyState message="No matching player records." />
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* STATISTICS */}

        {active === 'Statistics' && (
          <section>
            <SectionTitle
              eyebrow="THE NUMBERS GAME"
              title="Competition statistics"
            />

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[
                ['FIXTURES', fixtures.length],
                [
                  'FINISHED MATCHES',
                  fixtures.filter(isFinished).length,
                ],
                ['SCORER RECORDS', scorers.length],
                ['ASSIST RECORDS', assists.length],
              ].map(([label, value]) => (
                <div
                  key={String(label)}
                  className="glass rounded-2xl p-6"
                >
                  <div className="text-[10px] font-bold tracking-widest text-white/40">
                    {label}
                  </div>
                  <div className="display mt-3 text-5xl font-black text-[#c7ff3d]">
                    {value}
                  </div>
                </div>
              ))}
            </div>

            <div className="glass mt-6 rounded-2xl p-6 md:p-8">
              <SectionTitle
                eyebrow="DATA INFORMATION"
                title="Snapshot status"
              />

              <div className="grid gap-5 sm:grid-cols-2">
                {[
                  ['Competition', 'UEFA Champions League'],
                  ['Data season', season],
                  ['Connection', online ? 'Connected' : 'Offline'],
                  [
                    'Last sync',
                    updated
                      ? new Date(updated).toLocaleString()
                      : 'Not available',
                  ],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="rounded-xl border border-white/[.07] bg-white/[.025] p-4"
                  >
                    <div className="text-[10px] font-bold tracking-widest text-white/40">
                      {label}
                    </div>
                    <div className="mt-2 text-base font-bold">
                      {value}
                    </div>
                  </div>
                ))}
              </div>

              <p className="mt-6 text-xs leading-6 text-amber-200/70">
                These statistics describe the currently synced dataset.
                They are not necessarily live or current-season statistics.
              </p>
            </div>
          </section>
        )}


{/* KNOCKOUT */}
{active === 'Knockout' && (
  <section>
    <SectionTitle
      eyebrow="UEFA CHAMPIONS LEAGUE"
      title="Road to the Final"
      right={
        <span className="rounded-full border border-[#c7ff3d]/20 bg-[#c7ff3d]/[.06] px-3 py-2 text-[10px] font-bold text-[#c7ff3d]">
          {season} SEASON
        </span>
      }
    />

    <p className="mb-6 max-w-2xl text-sm leading-6 text-white/45">
      Explore knockout fixtures round by round. Check match scores,
      dates, team information and which teams have advanced.
    </p>

    {knockoutMatches.length ? (
      <KnockoutBoard matches={knockoutMatches} />
    ) : (
      <EmptyState message="No knockout-round fixtures were found in the current dataset." />
    )}
  </section>
)}

        {/* FOOTER */}

        <footer className="mt-14 flex flex-col justify-between gap-3 border-t border-white/10 pt-6 text-[10px] tracking-wider text-white/35 md:flex-row">
          <span>UVCL · FOOTBALL INTELLIGENCE PLATFORM</span>

          <span>
            SEASON: {season} · DATA: {online ? 'CONNECTED' : 'OFFLINE'}
            {' · '}
            LAST SYNC:{' '}
            {updated
              ? new Date(updated).toLocaleString()
              : 'NOT YET SYNCED'}
          </span>
          <span>
            © {new Date().getFullYear()}{" "}
            <span className="font-bold text-[#c7ff3d]">
              Yuvraj Singh Dodiya
            </span>
            . All rights reserved.
          </span>
        </footer>
      </div>
    </main>
  );
}
