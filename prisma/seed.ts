import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding Sports Scores (Match-Based vs Direct-Result Architecture)...");

  // Clean existing tables
  await prisma.auditLog.deleteMany();
  await prisma.news.deleteMany();
  await prisma.matchEvent.deleteMany();
  await prisma.matchScore.deleteMany();
  await prisma.result.deleteMany();
  await prisma.directResult.deleteMany();
  await prisma.match.deleteMany();
  await prisma.eventRegistration.deleteMany();
  await prisma.player.deleteMany();
  await prisma.event.deleteMany();
  await prisma.sport.deleteMany();
  await prisma.venue.deleteMany();
  await prisma.scoringRule.deleteMany();
  await prisma.user.deleteMany();
  await prisma.house.deleteMany();
  await prisma.tournament.deleteMany();
  await prisma.institution.deleteMany();
  await prisma.systemSetting.deleteMany();

  // Institution Creation
  const institution = await prisma.institution.create({
    data: {
      name: "Amrita Vishwa Vidyapeetham",
      shortName: "AMRITA",
      description: "Premier Multi-Campus University & Sports Championship Center",
      contactInfo: "sports@amrita.edu | +91 422 2685000",
    },
  });

  // System Settings Config
  await prisma.systemSetting.createMany({
    data: [
      { key: "INSTITUTION_ID", value: institution.id, description: "Active Institution ID" },
      { key: "INSTITUTION_NAME", value: institution.name, description: "Active Institution Name" },
      { key: "APP_NAME", value: "Sports Scores", description: "Application Main Name" },
      { key: "CREATOR", value: "Ruhan T.", description: "Platform Creator" },
      { key: "PRIMARY_COLOR", value: "#A4123F", description: "Pantone 7426 C" },
      { key: "SECONDARY_COLOR", value: "#414042", description: "BLACK 90%" },
    ],
  });

  // Tournament Creation
  const tournament = await prisma.tournament.create({
    data: {
      institutionId: institution.id,
      name: "Inter-House Sports Championship 2026",
      academicYear: "2026-2027",
      startDate: "2026-08-15",
      endDate: "2026-08-25",
      venue: "Amrita Central Sports Complex",
      description: "Annual Inter-House Sports & Athletic Championship promoting sportsmanship, leadership, and athletic excellence.",
      status: "LIVE",
      teamEditDeadline: new Date("2026-08-31T23:59:59Z"),
    },
  });

  // Scoring Rules Config
  await prisma.scoringRule.create({
    data: {
      tournamentId: tournament.id,
      type: "TEAM",
      winnerPoints: 10,
      runnerUpPoints: 5,
      thirdPoints: 0,
      participationPoints: 0,
      tieBreakOrder: JSON.stringify(["GOLD", "SILVER", "BRONZE", "EVENT_WINS", "TEAM_WINS", "INDIVIDUAL_WINS"]),
    },
  });

  await prisma.scoringRule.create({
    data: {
      tournamentId: tournament.id,
      type: "INDIVIDUAL",
      winnerPoints: 6,
      runnerUpPoints: 4,
      thirdPoints: 2,
      participationPoints: 0,
      tieBreakOrder: JSON.stringify(["GOLD", "SILVER", "BRONZE", "EVENT_WINS", "TEAM_WINS", "INDIVIDUAL_WINS"]),
    },
  });

  // Dynamic Houses Creation
  const houseRed = await prisma.house.create({
    data: {
      tournamentId: tournament.id,
      name: "House Red",
      shortName: "HR",
      color: "#DC2626",
      points: 44,
      goldCount: 3,
      silverCount: 2,
      bronzeCount: 2,
      rank: 1,
    },
  });

  const houseBlue = await prisma.house.create({
    data: {
      tournamentId: tournament.id,
      name: "House Blue",
      shortName: "HB",
      color: "#2563EB",
      points: 41,
      goldCount: 3,
      silverCount: 3,
      bronzeCount: 1,
      rank: 2,
    },
  });

  const houseGreen = await prisma.house.create({
    data: {
      tournamentId: tournament.id,
      name: "House Green",
      shortName: "HG",
      color: "#16A34A",
      points: 31,
      goldCount: 2,
      silverCount: 1,
      bronzeCount: 3,
      rank: 3,
    },
  });

  const houseYellow = await prisma.house.create({
    data: {
      tournamentId: tournament.id,
      name: "House Yellow",
      shortName: "HY",
      color: "#D97706",
      points: 34,
      goldCount: 2,
      silverCount: 2,
      bronzeCount: 2,
      rank: 4,
    },
  });

  // Users
  const adminPassword = await bcrypt.hash("admin123", 10);
  const captainPassword = await bcrypt.hash("captain123", 10);
  const umpirePassword = await bcrypt.hash("umpire123", 10);

  const admin = await prisma.user.create({
    data: {
      name: "Main Administrator",
      email: "admin@sports.edu",
      password: adminPassword,
      role: "ADMIN",
      status: "ACTIVE",
    },
  });

  await prisma.user.create({
    data: {
      name: "Captain Red (Rohan Kumar)",
      email: "captain.red@sports.edu",
      password: captainPassword,
      role: "CAPTAIN",
      houseId: houseRed.id,
      status: "ACTIVE",
    },
  });

  await prisma.user.create({
    data: {
      name: "Captain Blue (Karthik V)",
      email: "captain.blue@sports.edu",
      password: captainPassword,
      role: "CAPTAIN",
      houseId: houseBlue.id,
      status: "ACTIVE",
    },
  });

  await prisma.user.create({
    data: {
      name: "Captain Green (Deepak Nair)",
      email: "captain.green@sports.edu",
      password: captainPassword,
      role: "CAPTAIN",
      houseId: houseGreen.id,
      status: "ACTIVE",
    },
  });

  await prisma.user.create({
    data: {
      name: "Captain Yellow (Suresh R)",
      email: "captain.yellow@sports.edu",
      password: captainPassword,
      role: "CAPTAIN",
      houseId: houseYellow.id,
      status: "ACTIVE",
    },
  });

  const umpireJohn = await prisma.user.create({
    data: {
      name: "Chief Umpire John",
      email: "umpire.john@sports.edu",
      password: umpirePassword,
      role: "UMPIRE",
      status: "ACTIVE",
    },
  });

  const umpireSarah = await prisma.user.create({
    data: {
      name: "Umpire Sarah",
      email: "umpire.sarah@sports.edu",
      password: umpirePassword,
      role: "UMPIRE",
      status: "ACTIVE",
    },
  });

  // Venues
  const basketballCourt = await prisma.venue.create({
    data: { tournamentId: tournament.id, name: "Amrita Basketball Court A", location: "East Sports Complex", capacity: 600 },
  });
  const athleticsTrack = await prisma.venue.create({
    data: { tournamentId: tournament.id, name: "Main Athletics Arena", location: "Main Stadium", capacity: 3000 },
  });
  const footballField = await prisma.venue.create({
    data: { tournamentId: tournament.id, name: "Turf Football Ground", location: "West Arena", capacity: 2000 },
  });

  // Classification 1: MATCH-BASED SPORTS vs Classification 2: DIRECT-RESULT SPORTS
  const sportsData = [
    // MATCH-BASED SPORTS
    { name: "CHESS", compType: "MATCH_BASED", resType: "SCORE", dir: "HIGHER", isTeam: false, maxSquad: 2, maxPerHouse: 2, starting: 1, subs: 1, events: [{ name: "Chess Tournament", gender: "MEN" }, { name: "Chess Tournament", gender: "WOMEN" }] },
    { name: "CAROM", compType: "MATCH_BASED", resType: "SCORE", dir: "HIGHER", isTeam: false, maxSquad: 2, maxPerHouse: 2, starting: 1, subs: 1, events: [{ name: "Carom Championship", gender: "MEN" }, { name: "Carom Championship", gender: "WOMEN" }] },
    { name: "TABLE TENNIS", compType: "MATCH_BASED", resType: "SCORE", dir: "HIGHER", isTeam: false, maxSquad: 4, maxPerHouse: 2, starting: 1, subs: 3, events: [{ name: "Table Tennis Singles", gender: "MEN" }, { name: "Table Tennis Singles", gender: "WOMEN" }] },
    { name: "THROW BALL", compType: "MATCH_BASED", resType: "SCORE", dir: "HIGHER", isTeam: true, maxSquad: 12, maxPerHouse: 12, starting: 7, subs: 5, events: [{ name: "Throw Ball Tournament", gender: "WOMEN" }] },
    { name: "BASKETBALL", compType: "MATCH_BASED", resType: "SCORE", dir: "HIGHER", isTeam: true, maxSquad: 12, maxPerHouse: 12, starting: 5, subs: 7, events: [{ name: "Basketball Championship", gender: "MEN" }, { name: "Basketball Championship", gender: "WOMEN" }] },
    { name: "BADMINTON", compType: "MATCH_BASED", resType: "SCORE", dir: "HIGHER", isTeam: false, maxSquad: 7, maxPerHouse: 2, starting: 2, subs: 5, events: [{ name: "Badminton Singles", gender: "MEN" }, { name: "Badminton Singles", gender: "WOMEN" }] },
    { name: "FOOTBALL 7s", compType: "MATCH_BASED", resType: "SCORE", dir: "HIGHER", isTeam: true, maxSquad: 18, maxPerHouse: 18, starting: 7, subs: 11, events: [{ name: "Football 7s Championship", gender: "MEN" }] },
    { name: "VOLLEYBALL", compType: "MATCH_BASED", resType: "SCORE", dir: "HIGHER", isTeam: true, maxSquad: 12, maxPerHouse: 12, starting: 6, subs: 6, events: [{ name: "Volleyball Tournament", gender: "MEN" }, { name: "Volleyball Tournament", gender: "WOMEN" }] },
    { name: "KABADDI", compType: "MATCH_BASED", resType: "SCORE", dir: "HIGHER", isTeam: true, maxSquad: 12, maxPerHouse: 12, starting: 7, subs: 5, events: [{ name: "Kabaddi Championship", gender: "MEN" }] },
    { name: "KHO-KHO", compType: "MATCH_BASED", resType: "SCORE", dir: "HIGHER", isTeam: true, maxSquad: 12, maxPerHouse: 12, starting: 9, subs: 3, events: [{ name: "Kho-Kho Tournament", gender: "MEN" }, { name: "Kho-Kho Tournament", gender: "WOMEN" }] },
    { name: "CRICKET", compType: "MATCH_BASED", resType: "SCORE", dir: "HIGHER", isTeam: true, maxSquad: 15, maxPerHouse: 15, starting: 11, subs: 4, events: [{ name: "T10 Cricket Championship", gender: "MEN" }] },

    // DIRECT-RESULT SPORTS (ATHLETICS TRACK: TIME / LOWER IS BETTER)
    { name: "100 METERS", compType: "DIRECT_RESULT", resType: "TIME", dir: "LOWER", isTeam: false, maxSquad: 8, maxPerHouse: 2, starting: 1, subs: 0, events: [{ name: "100m Sprint", gender: "MEN" }, { name: "100m Sprint", gender: "WOMEN" }] },
    { name: "200 METERS", compType: "DIRECT_RESULT", resType: "TIME", dir: "LOWER", isTeam: false, maxSquad: 8, maxPerHouse: 2, starting: 1, subs: 0, events: [{ name: "200m Sprint", gender: "MEN" }, { name: "200m Sprint", gender: "WOMEN" }] },
    { name: "400 METERS", compType: "DIRECT_RESULT", resType: "TIME", dir: "LOWER", isTeam: false, maxSquad: 8, maxPerHouse: 2, starting: 1, subs: 0, events: [{ name: "400m Race", gender: "MEN" }, { name: "400m Race", gender: "WOMEN" }] },
    { name: "800 METERS", compType: "DIRECT_RESULT", resType: "TIME", dir: "LOWER", isTeam: false, maxSquad: 8, maxPerHouse: 2, starting: 1, subs: 0, events: [{ name: "800m Race", gender: "MEN" }, { name: "800m Race", gender: "WOMEN" }] },
    { name: "1500 METERS", compType: "DIRECT_RESULT", resType: "TIME", dir: "LOWER", isTeam: false, maxSquad: 8, maxPerHouse: 2, starting: 1, subs: 0, events: [{ name: "1500m Race", gender: "MEN" }, { name: "1500m Race", gender: "WOMEN" }] },
    { name: "3000 METERS", compType: "DIRECT_RESULT", resType: "TIME", dir: "LOWER", isTeam: false, maxSquad: 8, maxPerHouse: 2, starting: 1, subs: 0, events: [{ name: "3000m Race", gender: "WOMEN" }] },
    { name: "5000 METERS", compType: "DIRECT_RESULT", resType: "TIME", dir: "LOWER", isTeam: false, maxSquad: 8, maxPerHouse: 2, starting: 1, subs: 0, events: [{ name: "5000m Race", gender: "MEN" }] },

    // DIRECT-RESULT SPORTS (ATHLETICS FIELD: DISTANCE / HIGHER IS BETTER)
    { name: "SHOT PUT", compType: "DIRECT_RESULT", resType: "DISTANCE", dir: "HIGHER", isTeam: false, maxSquad: 8, maxPerHouse: 2, starting: 1, subs: 0, events: [{ name: "Shot Put", gender: "MEN" }, { name: "Shot Put", gender: "WOMEN" }] },
    { name: "DISCUS THROW", compType: "DIRECT_RESULT", resType: "DISTANCE", dir: "HIGHER", isTeam: false, maxSquad: 8, maxPerHouse: 2, starting: 1, subs: 0, events: [{ name: "Discus Throw", gender: "MEN" }, { name: "Discus Throw", gender: "WOMEN" }] },
    { name: "HAMMER THROW", compType: "DIRECT_RESULT", resType: "DISTANCE", dir: "HIGHER", isTeam: false, maxSquad: 8, maxPerHouse: 2, starting: 1, subs: 0, events: [{ name: "Hammer Throw", gender: "MEN" }, { name: "Hammer Throw", gender: "WOMEN" }] },
    { name: "JAVELIN THROW", compType: "DIRECT_RESULT", resType: "DISTANCE", dir: "HIGHER", isTeam: false, maxSquad: 8, maxPerHouse: 2, starting: 1, subs: 0, events: [{ name: "Javelin Throw", gender: "MEN" }, { name: "Javelin Throw", gender: "WOMEN" }] },

    // DIRECT-RESULT SPORTS (POWERLIFTING & WEIGHTLIFTING: WEIGHT / HIGHER IS BETTER)
    { name: "POWER LIFTING", compType: "DIRECT_RESULT", resType: "WEIGHT", dir: "HIGHER", isTeam: false, maxSquad: 8, maxPerHouse: 2, starting: 1, subs: 0, events: [{ name: "Powerlifting Open", gender: "MEN" }, { name: "Powerlifting Open", gender: "WOMEN" }] },
    { name: "WEIGHTLIFTING", compType: "DIRECT_RESULT", resType: "WEIGHT", dir: "HIGHER", isTeam: false, maxSquad: 8, maxPerHouse: 2, starting: 1, subs: 0, events: [{ name: "Weightlifting Open", gender: "MEN" }, { name: "Weightlifting Open", gender: "WOMEN" }] },
  ];

  let basketballMenEvent: any = null;
  let footballMenEvent: any = null;
  let track400mWomenEvent: any = null;
  let shotPutMenEvent: any = null;

  for (const s of sportsData) {
    const sport = await prisma.sport.create({
      data: {
        tournamentId: tournament.id,
        name: s.name,
        competitionType: s.compType,
        resultType: s.resType,
        rankingDirection: s.dir,
        isTeamSport: s.isTeam,
        type: s.isTeam ? "TEAM" : "INDIVIDUAL",
        category: s.isTeam ? "Games" : "Athletics",
        maxSquadLimit: s.maxSquad,
        maxAthletesPerHouse: s.maxPerHouse,
        startingPlayers: s.starting,
        substituteLimit: s.subs,
        rules: `Official regulations for ${s.name}. Competition Type: ${s.compType}. Max athletes per house: ${s.maxPerHouse}.`,
        regulations: "Standard tournament regulations apply. Respect official decisions.",
      },
    });

    for (const e of s.events) {
      const createdEvent = await prisma.event.create({
        data: {
          tournamentId: tournament.id,
          sportId: sport.id,
          name: e.name,
          gender: e.gender,
          competitionType: s.compType,
          resultType: s.resType,
          rankingDirection: s.dir,
          type: s.isTeam ? "TEAM" : "INDIVIDUAL",
          category: s.isTeam ? "Games" : "Athletics",
          status: "SCHEDULED",
          date: "2026-08-18",
          time: "10:00 AM",
        },
      });

      if (s.name === "BASKETBALL" && e.gender === "MEN") basketballMenEvent = createdEvent;
      if (s.name === "FOOTBALL 7s" && e.gender === "MEN") footballMenEvent = createdEvent;
      if (s.name === "400 METERS" && e.gender === "WOMEN") track400mWomenEvent = createdEvent;
      if (s.name === "SHOT PUT" && e.gender === "MEN") shotPutMenEvent = createdEvent;
    }
  }

  // Master House Roster Players
  const masterPlayersData = [
    { name: "Rohan Sharma", playerId: "P-101", houseId: houseRed.id, gender: "MEN", position: "Guard", jersey: "7" },
    { name: "Aditya Kumar", playerId: "P-102", houseId: houseRed.id, gender: "MEN", position: "Forward", jersey: "10" },
    { name: "Sneha Red", playerId: "P-109", houseId: houseRed.id, gender: "WOMEN", position: "Sprinter", jersey: "2" },
    { name: "Karthik Raja", playerId: "P-103", houseId: houseBlue.id, gender: "MEN", position: "Center", jersey: "15" },
    { name: "Vikram Singh", playerId: "P-104", houseId: houseBlue.id, gender: "MEN", position: "Point Guard", jersey: "4" },
    { name: "Kavya Blue", playerId: "P-110", houseId: houseBlue.id, gender: "WOMEN", position: "Runner", jersey: "5" },
    { name: "Priya Nair", playerId: "P-105", houseId: houseGreen.id, gender: "WOMEN", position: "Sprinter", jersey: "1" },
    { name: "Deepak Patel", playerId: "P-106", houseId: houseGreen.id, gender: "MEN", position: "Raider", jersey: "9" },
    { name: "Ananya Roy", playerId: "P-107", houseId: houseYellow.id, gender: "WOMEN", position: "Setter", jersey: "8" },
    { name: "Suresh Pillai", playerId: "P-108", houseId: houseYellow.id, gender: "MEN", position: "Striker", jersey: "11" },
  ];

  const createdPlayersMap: Map<string, any> = new Map();

  for (const p of masterPlayersData) {
    const player = await prisma.player.create({
      data: {
        tournamentId: tournament.id,
        houseId: p.houseId,
        playerId: p.playerId,
        name: p.name,
        gender: p.gender,
        position: p.position,
        jerseyNumber: p.jersey,
        registrationStatus: "APPROVED",
      },
    });
    createdPlayersMap.set(p.playerId, player);
  }

  // Register Players to Events
  if (basketballMenEvent) {
    await prisma.eventRegistration.createMany({
      data: [
        { eventId: basketballMenEvent.id, houseId: houseRed.id, playerId: createdPlayersMap.get("P-101").id },
        { eventId: basketballMenEvent.id, houseId: houseRed.id, playerId: createdPlayersMap.get("P-102").id },
        { eventId: basketballMenEvent.id, houseId: houseBlue.id, playerId: createdPlayersMap.get("P-103").id },
        { eventId: basketballMenEvent.id, houseId: houseBlue.id, playerId: createdPlayersMap.get("P-104").id },
      ],
    });
  }

  if (track400mWomenEvent) {
    await prisma.eventRegistration.createMany({
      data: [
        { eventId: track400mWomenEvent.id, houseId: houseYellow.id, playerId: createdPlayersMap.get("P-107").id },
        { eventId: track400mWomenEvent.id, houseId: houseBlue.id, playerId: createdPlayersMap.get("P-110").id },
        { eventId: track400mWomenEvent.id, houseId: houseRed.id, playerId: createdPlayersMap.get("P-109").id },
        { eventId: track400mWomenEvent.id, houseId: houseGreen.id, playerId: createdPlayersMap.get("P-105").id },
      ],
    });

    // Seed Direct Result for 400m Women (Track: Time lower is better)
    await prisma.directResult.createMany({
      data: [
        {
          tournamentId: tournament.id,
          eventId: track400mWomenEvent.id,
          houseId: houseYellow.id,
          playerId: createdPlayersMap.get("P-107").id,
          lane: 4,
          attempt1: 57.66,
          bestResult: 57.66,
          unit: "sec",
          rank: 1,
          medal: "GOLD",
          points: 6,
          officialName: "Chief Umpire John",
          isOfficial: true,
        },
        {
          tournamentId: tournament.id,
          eventId: track400mWomenEvent.id,
          houseId: houseBlue.id,
          playerId: createdPlayersMap.get("P-110").id,
          lane: 2,
          attempt1: 57.92,
          bestResult: 57.92,
          unit: "sec",
          rank: 2,
          medal: "SILVER",
          points: 4,
          officialName: "Chief Umpire John",
          isOfficial: true,
        },
        {
          tournamentId: tournament.id,
          eventId: track400mWomenEvent.id,
          houseId: houseRed.id,
          playerId: createdPlayersMap.get("P-109").id,
          lane: 1,
          attempt1: 58.20,
          bestResult: 58.20,
          unit: "sec",
          rank: 3,
          medal: "BRONZE",
          points: 2,
          officialName: "Chief Umpire John",
          isOfficial: true,
        },
        {
          tournamentId: tournament.id,
          eventId: track400mWomenEvent.id,
          houseId: houseGreen.id,
          playerId: createdPlayersMap.get("P-105").id,
          lane: 3,
          attempt1: 58.31,
          bestResult: 58.31,
          unit: "sec",
          rank: 4,
          medal: null,
          points: 0,
          officialName: "Chief Umpire John",
          isOfficial: true,
        },
      ],
    });
  }

  // Sample Live Match-Based Game (Basketball Men: House Red vs House Blue)
  const liveBasketballMatch = await prisma.match.create({
    data: {
      tournamentId: tournament.id,
      eventId: basketballMenEvent.id,
      stage: "SEMI_FINAL",
      houseAId: houseRed.id,
      houseBId: houseBlue.id,
      venueId: basketballCourt.id,
      umpireId: umpireJohn.id,
      matchNumber: 1,
      date: "2026-08-16",
      time: "06:30 PM",
      status: "LIVE",
      currentPeriod: "Q4",
      timerSeconds: 392,
      timerRunning: true,
      timerLastStarted: new Date(),
      scoreA: 48,
      scoreB: 42,
      extraData: JSON.stringify({ timeoutsA: 1, timeoutsB: 2, foulsA: 4, foulsB: 3 }),
    },
  });

  await prisma.matchScore.create({
    data: {
      matchId: liveBasketballMatch.id,
      houseId: houseRed.id,
      scoreType: "POINTS_3",
      value: 3,
      period: "Q4",
      comment: "Three-pointer by Rohan Sharma!",
    },
  });

  // News Announcement
  await prisma.news.createMany({
    data: [
      {
        tournamentId: tournament.id,
        title: "Sports Scores Platform Active for 2026 Championship!",
        content: "Amrita Vishwa Vidyapeetham inter-house championship underway with match-based games and direct-result athletics.",
        authorName: "Sports Admin",
        isUrgent: false,
      },
    ],
  });

  await prisma.auditLog.create({
    data: {
      tournamentId: tournament.id,
      userId: admin.id,
      userName: admin.name,
      userRole: admin.role,
      action: "DATABASE_SEEDED",
      entity: "System",
      details: "Sports Scores platform seeded with Match-Based vs Direct-Result sports classification and athletics 2-per-house limits.",
    },
  });

  console.log("✅ Sports Scores database seeded successfully with Match-Based & Direct-Result architecture!");
}

main()
  .catch((e) => {
    console.error("❌ Error seeding database:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
