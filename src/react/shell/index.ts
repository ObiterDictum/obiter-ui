export type {
  AccountUser,
  AppPlatform,
  Crumb,
  DocumentTabStatus,
  MatterSummary,
  MatterTab,
  MatterTabKind,
  ModuleId,
  PaletteGroup,
  PaletteRow,
  SaveIndicator,
  SaveStateLabel,
  SaveStateStatus,
  ShellAccountActions,
  ShellAlertTone,
  ShellCommand,
  ShellIconComponent,
  ShellLayout,
  ShellModuleItem,
  ShellSection,
} from './types'

export { ContentFrame, type ContentFrameProps } from './content-frame'
export {
  ErrorReportingBoundary,
  type ErrorReportingBoundaryProps,
} from './error-boundary'
export {
  PagePanelProvider,
  PagePanelToggle,
  usePagePanel,
  type PagePanel,
} from './page-panel'
export { PageScaffold, type PageScaffoldProps } from './page-scaffold'

export { AccountMenu, initialsOf } from './account-menu'
export {
  CommandPaletteProvider,
  useCommandPalette,
  usePaletteActions,
  usePaletteActionsOptional,
  type CommandPaletteActions,
} from './command-palette'
export {
  CommandPaletteDialog,
  type CommandPaletteDialogProps,
} from './command-palette-dialog'
export { PaletteTrigger, type PaletteTriggerProps } from './palette-trigger'

export {
  ContentsGroup,
  ContentsFilter,
  ContentsNote,
  ContentsRow,
  MatterContents,
  MattersListContents,
  RedactContents,
  SearchContents,
  SettingsContents,
  VerifyContents,
  type ContentsFilterOption,
  type ContentsGroupData,
  type ContentsListItem,
  type ContentsTone,
  type MatterContentsProps,
  type MattersListContentsProps,
  type RedactContentsProps,
  type SearchContentsProps,
  type SettingsContentsProps,
  type SettingsContentsSection,
  type VerifyContentsProps,
} from './contents-sections'
export { ContentsPanel, type ContentsPanelProps } from './contents-panel'

export {
  DocumentTabSaveIndicator,
  DocumentTrackChangesMark,
  SaveStateMark,
} from './document-tab-save-indicator'

export {
  AppShellLayout,
  ShellFrame,
  type AppShellLayoutProps,
  type ShellFrameProps,
} from './frame'

export { MatterSplitSide, type MatterSplitSideProps } from './matter-split-side'
export { MatterTabsPane, type MatterTabsPaneProps } from './matter-split'
export {
  MatterSwitcher,
  matterChoices,
  type MatterSwitcherProps,
} from './matter-switcher'
export {
  MatterTabButton,
  TabIcon,
  tabAccessibleName,
  type MatterTabButtonProps,
} from './matter-tab-button'
export {
  MatterNewItemMenu,
  type MatterNewItemMenuProps,
} from './matter-tab-new-menu'
export { MatterTabStrip, type MatterTabStripProps } from './matter-tab-strip'
export { ModuleTabs, type ModuleTabsProps } from './module-tabs'

export {
  CleanTitleBar,
  TabsTitleBar,
  type CleanTitleBarProps,
  type TabsTitleBarProps,
  type TitleBarLayoutProps,
} from './title-bar-layouts'
export {
  BreadcrumbNav,
  TitleBarActions,
  TitleButton,
  iconButtonClass,
  titleIconClass,
} from './title-bar-parts'
export { TitleBar, type TitleBarProps } from './title-bar'

export {
  RightSlot,
  type RightSlotProps,
  type RightSlotTab,
  type RightSlotTabId,
} from './right-slot'
export {
  RightSlotOutlet,
  RightSlotPortal,
  RightSlotPortalProvider,
  useRightSlotTarget,
  useShowRightSlotTab,
  useShownRightSlotTab,
  type DocumentPanelTab,
} from './right-slot-portal'

export {
  formatShortcut,
  isMacPlatform,
  isPrimaryModifier,
  isTypingTarget,
  matchShellKey,
  modifierLabels,
  moduleShortcut,
  shortcutLabels,
  ShortcutHint,
  useIsMacPlatform,
  useShellShortcuts,
  type ShellKeyEvent,
  type ShellKeyMatch,
  type ShellShortcutHandlers,
} from './shell-shortcuts'
export {
  ShellMenuButton,
  ShellMenuPopup,
  type ShellMenuButtonProps,
  type ShellMenuPopupProps,
} from './shell-menu-popup'
export {
  ShellBootLoading,
  ShellError,
  ShellNotFound,
  ShellOfflineBanner,
  ShellPermissionDenied,
  ShellQueryError,
  useOffline,
  type ShellErrorProps,
  type ShellFailure,
  type ShellNotFoundProps,
  type ShellPermissionDeniedProps,
  type ShellQueryErrorProps,
} from './shell-states'
export { Sidebar, type SidebarProps } from './sidebar'
export { SidebarRail, type SidebarRailProps } from './sidebar-rail'
export {
  MatterRow,
  ModuleRow,
  RailItem,
  RailTooltip,
  SidebarCollapseToggle,
  countNote,
  countToneClass,
  matterInitials,
} from './sidebar-rows'
