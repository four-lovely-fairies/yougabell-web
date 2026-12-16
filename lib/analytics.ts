import * as amplitude from "@amplitude/analytics-browser";
import { sendGAEvent } from "@next/third-parties/google";

// 제품 분석 이벤트. 이벤트 속성에는 개인정보, 자녀 식별자, 채팅 원문을 넣지 않는다.

type OnboardingStep =
  | "consent"
  | "parent"
  | "interest"
  | "notification"
  | "app_usage"
  | "children";

export type OnboardingEvent =
  | { type: "onboarding_intro_view"; page?: number }
  // 단계별 이탈을 보려면 "본 사람"이 있어야 한다 — 완료만 있으면 어디서 빠지는지 모른다.
  | { type: "onboarding_step_view"; step: OnboardingStep }
  | { type: "onboarding_google_sign_in_click" }
  | { type: "onboarding_apple_sign_in_click" }
  | { type: "onboarding_kakao_sign_in_click" }
  | {
      type: "onboarding_step_complete";
      step: OnboardingStep;
      /** consent: 마케팅 수신 동의 여부 */
      marketing?: boolean;
      /** notification: [허용하기] / [나중에] */
      choice?: "allow" | "later";
      /** notification: 기기 알림 권한 결과 */
      permission?: "granted" | "denied";
    }
  | { type: "onboarding_work_status_filled" }
  | { type: "onboarding_skip"; from: "intro" }
  | { type: "onboarding_finish"; hasInviteCode?: boolean };

// 친구 초대(레퍼럴). 초대 코드·전화번호·친구 이름은 넣지 않는다.
export type ReferralEvent =
  | { type: "invite_code_step_view" }
  | {
      type: "invite_code_submit";
      result: "valid" | "not_found" | "self" | "error";
    }
  | { type: "invite_code_skip" }
  | { type: "notice_sheet_view"; name: "referral_invite" | "referral_coupon" | "favorite_tip" }
  | {
      type: "notice_sheet_click";
      name: "referral_invite" | "referral_coupon" | "favorite_tip";
      action: "confirm" | "close";
    }
  | {
      type: "referral_view";
      entry: "home_popup" | "settings" | "notification" | "direct";
      joinedCount: number;
    }
  | { type: "referral_invite_click" }
  | { type: "referral_share"; method: "kakao" | "copy" | "sms" }
  | { type: "referral_reward_claim_submit" };

// 설정 화면 이벤트 (docs/features/20260519-settings.md §6).
export type SettingsEvent =
  | { type: "settings_open" }
  | {
      type: "settings_notification_change";
      notificationType: "play_10min" | "weekly_report";
      enabled: boolean;
    }
  // 알림 설정 — 기기 알림 권한이 꺼져 있을 때 보이는 빈 화면과 [알림 켜기]
  | { type: "settings_notification_permission_view" }
  | {
      type: "settings_notification_permission_click";
      result: "granted" | "denied" | "opened_settings";
    }
  | { type: "settings_interests_save"; count: number }
  | { type: "settings_parent_save" }
  | { type: "settings_child_add" }
  | { type: "settings_child_update"; childId: string }
  | { type: "settings_child_delete"; childId: string }
  | { type: "settings_logout" }
  | { type: "settings_account_delete_confirm" };

// 1:1 문의 이벤트 (docs/features/20260819-inquiry.md §6).
// 제목·본문·이메일은 개인정보를 담을 수 있어 속성으로 보내지 않는다.
export type InquiryEvent =
  | { type: "inquiry_list_view" }
  | { type: "inquiry_form_view" }
  | { type: "inquiry_submit"; category: string | null }
  | { type: "inquiry_detail_view"; status: string };

// AI 챗봇 이벤트 (docs/features/20260525-ai-integration.md §6).
export type ChatEvent =
  | { type: "chat_open" }
  | { type: "chat_message_send"; length: number }
  | { type: "chat_response_first_token"; latencyMs: number }
  | {
      type: "chat_response_complete";
      latencyMs: number;
      cardCount: number;
      sourceCount: number;
    }
  | { type: "chat_response_error"; reason: string }
  | { type: "chat_quick_reply_use"; label: string }
  | { type: "chat_source_link_open"; domain: string }
  | { type: "chat_feedback"; helpful: boolean };

export type HomeEvent =
  | { type: "home_view" }
  | { type: "home_child_switch" }
  | { type: "home_mood_submit" }
  | { type: "home_notification_open" }
  | { type: "home_notifications_mark_all_read" }
  | { type: "home_mission_start_click" }
  | { type: "home_play_notification_nudge_click" }
  | { type: "home_mission_restart" };

/** 놀이 상세가 열린 경로 — 오늘의 놀이 상세 / 관심 놀이·놀이 내역 상세 */
export type MissionEntry = "today" | "saved";
/**
 * 완료를 누른 곳 — 기획 의도(타이머 vs 즉시 완료) 효과 측정용.
 * - detail_direct: 상세 화면 [놀이 다 했어요]
 * - detail_exit_sheet: 상세에서 나갈 때 시트 [네, 다 했어요]
 * - timer_screen: 타이머 화면 [조기완료] 또는 시간 종료
 */
export type MissionCompleteSource =
  | "detail_direct"
  | "detail_exit_sheet"
  | "timer_screen";

// 찜(관심 놀이) — 어디서 눌렀는지(source)로 구분한다. 저장에 성공했을 때만 남긴다.
export type FavoriteSource =
  | "today_detail" // 오늘의 놀이 상세 하트
  | "exit_sheet" // 놀이 상세에서 나갈 때 시트의 [관심 놀이에 저장]
  | "history" // 놀이 내역 목록 하트
  | "saved_list" // 관심 놀이 목록 하트(해제)
  | "saved_detail"; // 관심 놀이 상세 하트

export type FavoriteEvent =
  | {
      type: "play_favorite_toggle";
      action: "add" | "remove";
      source: FavoriteSource;
    }
  | { type: "saved_plays_view"; count: number }
  | { type: "saved_play_open" };

// 놀이 내역·관심 놀이 화면(마이페이지 바로가기). 검색어 원문은 넣지 않는다.
export type LibraryScreen = "history" | "saved";
export type LibraryEvent =
  | {
      type: "settings_shortcut_click";
      target:
        | "play_history"
        | "saved_plays"
        | "notification_settings"
        | "referral"
        | "inquiry_fab";
    }
  | { type: "play_history_view"; count: number }
  | { type: "play_history_view_change"; view: "calendar" | "list" }
  | { type: "play_history_month_change" }
  | { type: "play_history_open" }
  | { type: "library_search"; screen: LibraryScreen }
  | { type: "library_category_filter"; screen: LibraryScreen; category: string }
  | { type: "library_order_change"; screen: LibraryScreen; order: string }
  | { type: "play_detail_view" };

export type MissionEvent =
  | { type: "mission_view" }
  | {
      type: "mission_start";
      startMode: "timer" | "direct";
      entry?: MissionEntry;
    }
  | { type: "mission_resume" }
  | { type: "mission_pause" }
  | {
      type: "mission_complete";
      completionType: "timer" | "early" | "manual";
      source: MissionCompleteSource;
      entry?: MissionEntry;
      elapsedSeconds?: number;
    }
  // 클릭 시점(API 결과와 무관) — 의도 대비 성공률을 보기 위함
  | { type: "mission_timer_start_click"; entry: MissionEntry }
  | {
      type: "mission_complete_click";
      source: MissionCompleteSource;
      entry?: MissionEntry;
      timerAction?: "early_complete";
    }
  | { type: "mission_feedback_submit" };

export type RoadmapEvent =
  | { type: "roadmap_view" }
  | { type: "roadmap_month_select" };

export type WeeklyReportEvent =
  | { type: "weekly_report_view"; hasReport: boolean }
  | { type: "weekly_report_mission_start" }
  | { type: "weekly_report_picker_open"; reportCount: number }
  | { type: "weekly_report_select"; isLatest: boolean; position: number };

/**
 * 하단 네비게이션 유입 (2026-08-20 추가).
 *
 * 탭별로 이벤트를 나누지 않고 `tab` 속성으로 구분한다 — 탭이 늘거나 이름이 바뀌어도
 * 이벤트 목록이 흔들리지 않고, Amplitude에서 탭 간 비교를 한 차트로 볼 수 있다.
 *
 * 이미 열려 있는 탭을 다시 누른 경우는 보내지 않는다. "어느 경로로 들어왔는가"를
 * 보려는 지표라 화면 전환이 없는 탭은 유입이 아니다.
 */
export type NavigationEvent = {
  type: "bottom_nav_tap";
  tab: "home" | "roadmap" | "chat" | "report" | "my";
};

export type AnalyticsEvent =
  | OnboardingEvent
  | SettingsEvent
  | ChatEvent
  | HomeEvent
  | MissionEvent
  | RoadmapEvent
  | WeeklyReportEvent
  | InquiryEvent
  | NavigationEvent
  | ReferralEvent
  | FavoriteEvent
  | LibraryEvent;

type AmplitudeEvent = {
  name: string;
  properties?: Record<string, boolean | number | string>;
};

/** 값이 없는(undefined) 프로퍼티는 빼고 보낸다. */
const props = (
  input: Record<string, boolean | number | string | undefined>,
): Record<string, boolean | number | string> =>
  Object.fromEntries(
    Object.entries(input).filter(([, value]) => value !== undefined),
  ) as Record<string, boolean | number | string>;

let initialized = false;

function initializeAmplitude(): boolean {
  if (typeof window === "undefined") return false;

  const apiKey = process.env.NEXT_PUBLIC_AMPLITUDE_API_KEY;
  if (!apiKey) return false;

  if (!initialized) {
    amplitude.init(apiKey, {
      // 육아·채팅 UI의 입력값과 클릭 대상이 자동 수집되지 않도록 한다.
      autocapture: false,
      defaultTracking: false,
    });
    initialized = true;
  }

  return true;
}

export function toAmplitudeEvent(event: AnalyticsEvent): AmplitudeEvent {
  switch (event.type) {
    case "onboarding_intro_view":
      return {
        name: "Onboarding Intro Viewed",
        properties: { page: event.page ?? 1 },
      };
    case "onboarding_google_sign_in_click":
      return {
        name: "Onboarding Sign In Clicked",
        properties: { provider: "google" },
      };
    case "onboarding_apple_sign_in_click":
      return {
        name: "Onboarding Sign In Clicked",
        properties: { provider: "apple" },
      };
    case "onboarding_kakao_sign_in_click":
      return {
        name: "Onboarding Sign In Clicked",
        properties: { provider: "kakao" },
      };
    case "onboarding_step_view":
      return {
        name: "Onboarding Step Viewed",
        properties: { step: event.step },
      };
    case "onboarding_step_complete":
      return {
        name: "Onboarding Step Completed",
        properties: props({
          step: event.step,
          marketing: event.marketing,
          choice: event.choice,
          permission: event.permission,
        }),
      };
    case "onboarding_work_status_filled":
      return { name: "Onboarding Work Status Filled" };
    case "onboarding_skip":
      return { name: "Onboarding Skipped", properties: { from: event.from } };
    case "onboarding_finish":
      return {
        name: "Onboarding Completed",
        properties: props({ has_invite_code: event.hasInviteCode }),
      };
    case "invite_code_step_view":
      return { name: "Invite Code Step Viewed" };
    case "invite_code_submit":
      return {
        name: "Invite Code Submitted",
        properties: { result: event.result },
      };
    case "invite_code_skip":
      return { name: "Invite Code Skipped" };
    case "notice_sheet_view":
      return { name: "Notice Sheet Viewed", properties: { name: event.name } };
    case "notice_sheet_click":
      return {
        name: "Notice Sheet Clicked",
        properties: { name: event.name, action: event.action },
      };
    case "referral_view":
      return {
        name: "Referral Viewed",
        properties: { entry: event.entry, joined_count: event.joinedCount },
      };
    case "referral_invite_click":
      return { name: "Referral Invite Clicked" };
    case "referral_share":
      return { name: "Referral Shared", properties: { method: event.method } };
    case "referral_reward_claim_submit":
      return { name: "Referral Reward Claimed" };
    case "settings_open":
      return { name: "Settings Opened" };
    case "settings_notification_change":
      return {
        name: "Settings Notification Changed",
        properties: {
          notification_type: event.notificationType,
          enabled: event.enabled,
        },
      };
    case "settings_notification_permission_view":
      return { name: "Settings Notification Permission Viewed" };
    case "settings_notification_permission_click":
      return {
        name: "Settings Notification Permission Clicked",
        properties: { result: event.result },
      };
    case "settings_interests_save":
      return {
        name: "Settings Interests Saved",
        properties: { count: event.count },
      };
    case "settings_parent_save":
      return { name: "Settings Parent Saved" };
    case "settings_child_add":
      return { name: "Settings Child Added" };
    case "settings_child_update":
      return { name: "Settings Child Updated" };
    case "settings_child_delete":
      return { name: "Settings Child Deleted" };
    case "settings_logout":
      return { name: "Settings Logged Out" };
    case "inquiry_list_view":
      return { name: "Inquiry List Viewed" };
    case "inquiry_form_view":
      return { name: "Inquiry Form Viewed" };
    case "inquiry_submit":
      return {
        name: "Inquiry Submitted",
        properties: { category: event.category ?? "unspecified" },
      };
    case "inquiry_detail_view":
      return {
        name: "Inquiry Detail Viewed",
        properties: { status: event.status },
      };
    case "settings_account_delete_confirm":
      return { name: "Settings Account Deletion Confirmed" };
    case "chat_open":
      return { name: "Chat Opened" };
    case "chat_message_send":
      return {
        name: "Chat Message Sent",
        properties: { length: event.length },
      };
    case "chat_response_first_token":
      return {
        name: "Chat Response First Token",
        properties: { latency_ms: event.latencyMs },
      };
    case "chat_response_complete":
      return {
        name: "Chat Response Completed",
        properties: {
          latency_ms: event.latencyMs,
          card_count: event.cardCount,
          source_count: event.sourceCount,
        },
      };
    case "chat_response_error":
      return { name: "Chat Response Failed" };
    case "chat_quick_reply_use":
      return { name: "Chat Quick Reply Used" };
    case "chat_source_link_open":
      return { name: "Chat Source Link Opened" };
    case "chat_feedback":
      return {
        name: "Chat Feedback Submitted",
        properties: { helpful: event.helpful },
      };
    case "home_view":
      return { name: "Home Viewed" };
    case "home_child_switch":
      return { name: "Home Child Switched" };
    case "home_mood_submit":
      return { name: "Home Mood Submitted" };
    case "home_notification_open":
      return { name: "Home Notification Opened" };
    case "home_notifications_mark_all_read":
      return { name: "Home Notifications Marked All Read" };
    case "home_mission_start_click":
      return { name: "Home Mission Start Clicked" };
    case "home_play_notification_nudge_click":
      return { name: "Home Play Notification Nudge Clicked" };
    case "home_mission_restart":
      return { name: "Home Mission Restarted" };
    case "mission_view":
      return { name: "Mission Viewed" };
    case "mission_start":
      return {
        name: "Mission Started",
        properties: props({ start_mode: event.startMode, entry: event.entry }),
      };
    case "mission_timer_start_click":
      return {
        name: "Mission Timer Start Clicked",
        properties: { entry: event.entry },
      };
    case "mission_complete_click":
      return {
        name: "Mission Complete Clicked",
        properties: props({
          source: event.source,
          entry: event.entry,
          timer_action: event.timerAction,
        }),
      };
    case "mission_resume":
      return { name: "Mission Resumed" };
    case "mission_pause":
      return { name: "Mission Paused" };
    case "mission_complete":
      return {
        name: "Mission Completed",
        properties: props({
          completion_type: event.completionType,
          source: event.source,
          entry: event.entry,
          elapsed_seconds: event.elapsedSeconds,
        }),
      };
    case "mission_feedback_submit":
      return { name: "Mission Feedback Submitted" };
    case "roadmap_view":
      return { name: "Roadmap Viewed" };
    case "roadmap_month_select":
      return { name: "Roadmap Month Selected" };
    case "weekly_report_view":
      return {
        name: "Weekly Report Viewed",
        properties: { has_report: event.hasReport },
      };
    case "weekly_report_mission_start":
      return { name: "Weekly Report Mission Started" };
    case "weekly_report_picker_open":
      return {
        name: "Weekly Report Picker Opened",
        properties: { report_count: event.reportCount },
      };
    case "weekly_report_select":
      return {
        name: "Weekly Report Selected",
        properties: { is_latest: event.isLatest, position: event.position },
      };
    case "settings_shortcut_click":
      return {
        name: "Settings Shortcut Clicked",
        properties: { target: event.target },
      };
    case "play_history_view":
      return {
        name: "Play History Viewed",
        properties: { count: event.count },
      };
    case "play_history_view_change":
      return {
        name: "Play History View Changed",
        properties: { view: event.view },
      };
    case "play_history_month_change":
      return { name: "Play History Month Changed" };
    case "play_history_open":
      return { name: "Play History Item Opened" };
    case "library_search":
      return { name: "Library Searched", properties: { screen: event.screen } };
    case "library_category_filter":
      return {
        name: "Library Category Filtered",
        properties: { screen: event.screen, category: event.category },
      };
    case "library_order_change":
      return {
        name: "Library Order Changed",
        properties: { screen: event.screen, order: event.order },
      };
    case "play_detail_view":
      return { name: "Play Detail Viewed" };
    case "play_favorite_toggle":
      return {
        name:
          event.action === "add"
            ? "Play Favorite Added"
            : "Play Favorite Removed",
        properties: { source: event.source },
      };
    case "saved_plays_view":
      return { name: "Saved Plays Viewed", properties: { count: event.count } };
    case "saved_play_open":
      return { name: "Saved Play Opened" };
    case "bottom_nav_tap":
      return { name: "Bottom Nav Tapped", properties: { tab: event.tab } };
  }
}

export function toGoogleAnalyticsEventName(
  event: AnalyticsEvent,
): string | null {
  return event.type === "home_play_notification_nudge_click"
    ? "home_play_notification_nudge_click"
    : null;
}

export function track(event: AnalyticsEvent): void {
  if (typeof window === "undefined") return;
  if (process.env.NODE_ENV !== "production") {
    console.info("[analytics]", event.type, event);
  }

  const googleAnalyticsEventName = toGoogleAnalyticsEventName(event);
  if (googleAnalyticsEventName && process.env.NEXT_PUBLIC_GA_ID) {
    sendGAEvent("event", googleAnalyticsEventName);
  }

  if (!initializeAmplitude()) return;

  const amplitudeEvent = toAmplitudeEvent(event);
  amplitude.track(amplitudeEvent.name, amplitudeEvent.properties);
}

/** Supabase UUID만 사용하고 이메일·이름·자녀 정보는 Amplitude에 보내지 않는다. */
export function setAnalyticsUserId(userId: string): void {
  if (!initializeAmplitude()) return;
  amplitude.setUserId(userId);
}

/** 로그아웃 또는 계정 탈퇴 뒤 이전 사용자와 이후 익명 활동의 연결을 끊는다. */
export function resetAnalyticsIdentity(): void {
  if (!initializeAmplitude()) return;
  amplitude.reset();
}

/** Performance payloads contain only technical metadata, never domain records. */
export function trackPerformance(
  name: string,
  fields: Record<string, string | number | boolean>,
): void {
  if (process.env.NODE_ENV !== "production")
    console.info("[performance]", name, fields);
  if (initializeAmplitude()) amplitude.track(`Performance ${name}`, fields);
}
