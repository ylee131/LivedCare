import {
  Accessibility,
  Apple,
  Baby,
  BookOpen,
  Briefcase,
  BriefcaseBusiness,
  Bus,
  CalendarDays,
  Car,
  FileText,
  HandCoins,
  HeartHandshake,
  House,
  Languages,
  Lightbulb,
  type LucideIcon,
  Moon,
  Package,
  Phone,
  Pill,
  Repeat,
  ShieldCheck,
  ShieldPlus,
  Smartphone,
  Sparkles,
  Tag,
  Truck,
  Video,
  Wallet,
} from "lucide-react";
import type { CategoryId } from "@/lib/categories";

/** Presentation only: a friendly icon for each concern category. */
export const CATEGORY_ICON: Record<CategoryId, LucideIcon> = {
  medication_cost: Wallet,
  insurance: ShieldPlus,
  transportation: Bus,
  work_schedule: Briefcase,
  caregiving: Baby,
  food_diet: Apple,
  pharmacy_access: Pill,
  understanding_instructions: BookOpen,
  language_communication: Languages,
  technology_telehealth: Smartphone,
  housing: House,
  accessibility: Accessibility,
  support_at_home: HeartHandshake,
  equipment_cost: Package,
  other: Sparkles,
};

/** Presentation only: picks an icon for a support option from its label. */
const OPTION_ICONS: [RegExp, LucideIcon][] = [
  [/evening|night|after work/i, Moon],
  [/weekend|saturday|sunday/i, CalendarDays],
  [/video|virtual|telehealth|online visit/i, Video],
  [/phone|call/i, Phone],
  [/ride|transport|travel|bus|car|taxi/i, Car],
  [/deliver|mail/i, Truck],
  [/interpret|translat|language|spanish|in my language/i, Languages],
  [/insurance|cover/i, ShieldCheck],
  [/assist|program|help pay|pay for|financial/i, HandCoins],
  [/cost|price|generic|cheaper|coupon|lower/i, Tag],
  [/work|note|employer|job/i, BriefcaseBusiness],
  [/written|instruction|explain|teach/i, FileText],
  [/pharmac/i, Pill],
  [/borrow|loan/i, Repeat],
  [/child|caregiv|family/i, Baby],
  [/food|meal|grocer/i, Apple],
  [/home|visit at home/i, House],
];

export function optionIcon(label: string): LucideIcon {
  return OPTION_ICONS.find(([re]) => re.test(label))?.[1] ?? Lightbulb;
}
