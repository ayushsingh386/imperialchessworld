import courseBeginner from "@/assets/course-beginner.png";
import courseAdvBeginner from "@/assets/course-adv-beginner.png";
import courseIntermediate from "@/assets/course-intermediate.png";
import courseAdvanced from "@/assets/course-advanced.png";
import courseMaster from "@/assets/course-expert-v3.png";
import courseExpert from "@/assets/course-master-v3.jpg";

export interface Course {
  slug: string;
  title: string;
  ageRange: string;
  tagline: string;
  duration: string;
  description: string;
  highlights: string[];
  curriculum: { title: string; details: string }[];
  avatar: string;
}

export const COURSES: Course[] = [
  {
    slug: "beginner",
    title: "Beginner Level",
    ageRange: "Ages 4–7 · Just starting out",
    tagline: "A playful first introduction to the royal game.",
    duration: "8 weeks · 2 sessions / week",
    description:
      "Our Beginner Level program is a warm, story-driven introduction to chess. Young learners discover how each piece moves, build focus, and play their first full games.",
    highlights: ["Piece movement", "Board setup", "First checkmates"],
    curriculum: [],
    avatar: courseBeginner,
  },
  {
    slug: "advanced-beginner",
    title: "Advanced Beginner",
    ageRange: "Ages 6–9 · Knows basics",
    tagline: "Build the patterns every strong player relies on.",
    duration: "10 weeks · 2 sessions / week",
    description:
      "Introducing key tactical patterns and basic checkmates that form the foundation of stronger play.",
    highlights: ["Tactics: Pin, Fork", "Ladder mates", "Opening rules"],
    curriculum: [],
    avatar: courseAdvBeginner,
  },
  {
    slug: "intermediate",
    title: "Intermediate Level",
    ageRange: "Ages 8–12 · Tactics ready",
    tagline: "Sharpen calculation and strategic understanding.",
    duration: "12 weeks · 2 sessions / week",
    description:
      "Train calculation, build a real opening repertoire, and learn strategic pawn structures.",
    highlights: ["Opening prep", "Strategy", "Endgame technique"],
    curriculum: [],
    avatar: courseIntermediate,
  },
  {
    slug: "advanced",
    title: "Advanced Level",
    ageRange: "Ages 10+ · Competitive",
    tagline: "Train like a tournament player.",
    duration: "Ongoing · 3 sessions / week",
    description:
      "Deep opening prep, structured calculation training, and weekly game analysis with titled coaches.",
    highlights: ["Engine prep", "Strategy clinics", "Game analysis"],
    curriculum: [],
    avatar: courseAdvanced,
  },
  {
    slug: "master",
    title: "Master Level",
    ageRange: "FIDE Rated Players",
    tagline: "Get FIDE Title.",
    duration: "Bespoke · GM Mentorship",
    description:
      "Bespoke one-on-one training with grandmasters for players aiming for international titles.",
    highlights: ["1:1 GM Mentor", "Psychology", "Title Roadmap"],
    curriculum: [],
    avatar: courseMaster,
  },
  {
    slug: "expert",
    title: "Expert Level",
    ageRange: "Tournament Players",
    tagline: "Journey to Grandmaster.",
    duration: "Custom · 4 sessions / week",
    description:
      "Elite training focusing on deep positional mastery and high-level tournament preparation.",
    highlights: ["Positional play", "Prophylaxis", "Elite tactics"],
    curriculum: [],
    avatar: courseExpert,
  },
];

export const getCourse = (slug: string) => COURSES.find((c) => c.slug === slug);