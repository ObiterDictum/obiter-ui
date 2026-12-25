import '../foundation/styles.css'

export { cn } from './lib/cn'
export { useMediaQuery } from './lib/use-media-query'

export {
  applyAppTheme,
  setAppTheme,
  setTheme,
  THEME_STORAGE_KEY,
  useAppTheme,
  useTheme,
  useThemeChoice,
  type AppTheme,
  type ThemeChoice,
} from './theme'
export { ThemeToggle } from './theme-toggle'

export {
  Card,
  CardHead,
  CardBody,
  CardFoot,
  cardClassName,
} from './primitives/card'
export { PageContainer } from './primitives/page-container'
export { PageHeader, type PageHeaderProps } from './primitives/page-header'
export {
  FilterRow,
  FilterOption,
  type FilterOptionProps,
} from './primitives/filter-row'
export {
  ResponsiveTable,
  type ResponsiveTableColumn,
  type ResponsiveTableProps,
} from './primitives/responsive-table'
export {
  AuthorityCard,
  RelationshipConnectorLabel,
  TreatmentStatusBadge,
  type AuthorityCardProps,
  type AuthorityRelationship,
  type AuthorityTreatmentStatus,
  type RelationshipConnectorLabelProps,
  type TreatmentStatusBadgeProps,
} from './primitives/authority-map'
export {
  Button,
  buttonClassName,
  type ButtonProps,
  type ButtonSize,
  type ButtonVariant,
} from './primitives/button'
export { IconButton, type IconButtonProps } from './primitives/icon-button'
export {
  Toolbar,
  ToolbarGroup,
  ToolbarDivider,
  ToolbarSpacer,
  ToolbarItem,
  type ToolbarProps,
} from './primitives/toolbar'
export {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  type TooltipContentProps,
  type TooltipSide,
} from './primitives/tooltip'
export {
  SegmentedControl,
  type SegmentedControlOption,
  type SegmentedControlProps,
} from './primitives/segmented-control'
export {
  StatusLabel,
  StatusLabel as StatusDot,
  type StatusLabelProps,
  type StatusLabelProps as StatusDotProps,
  type StatusTone,
} from './primitives/status-label'
export {
  ReviewList,
  ReviewListRow,
  type ReviewListProps,
  type ReviewListRowProps,
} from './primitives/review-list-row'
export { SplitPane, type SplitPaneProps } from './primitives/split-pane'
export {
  UndoRedoControls,
  type UndoRedoControlsProps,
} from './primitives/undo-redo-controls'
export {
  ErrorNotice,
  Notice,
  WarningNotice,
  type InlineNoticeProps,
  type NoticeProps,
  type NoticeTone,
} from './primitives/notice'
export { ActionBar, type ActionBarProps } from './primitives/action-bar'
export {
  ZoomControls,
  type ZoomControlsProps,
} from './primitives/zoom-controls'
export {
  DocumentSheet,
  DocumentPageNumber,
  type DocumentSheetProps,
} from './primitives/document-sheet'
export {
  DocumentMark,
  RedactionBar,
  type DocumentMarkProps,
  type DocumentMarkState,
} from './primitives/document-mark'
export {
  DocumentCompare,
  type DocumentCompareProps,
  type DocumentViewMode,
} from './primitives/document-compare'

export { Input, type InputProps } from './primitives/input'
export { Textarea, type TextareaProps } from './primitives/textarea'
export {
  FieldRow,
  PasswordField,
  ReadOnlyField,
  SavedNotice,
  SectionHeading,
  type FieldRowProps,
  type PasswordFieldProps,
  type ReadOnlyFieldProps,
  type SectionHeadingProps,
} from './primitives/settings-fields'
export {
  DropZone,
  MatterDropZone,
  MatterUploadButton,
  NewDocumentButton,
  UploadButton,
  type DropZoneProps,
  type MatterDropZoneProps,
  type MatterUploadButtonProps,
  type NewDocumentButtonProps,
  type UploadButtonProps,
} from './primitives/upload'
export {
  LockBadge,
  PolicySwitch,
  type LockBadgeProps,
  type PolicySwitchProps,
} from './primitives/policy-controls'
export {
  WorkspaceHeader,
  type WorkspaceHeaderMatter,
  type WorkspaceHeaderOrganisation,
  type WorkspaceHeaderProps,
} from './primitives/word-addin-header'
export {
  DatePicker,
  type DatePickerProps,
  formatDdMmYyyy,
  parseDdMmYyyy,
} from './primitives/date-picker'
export { Switch } from './primitives/switch'
export {
  Select,
  type SelectProps,
  type SelectOption,
} from './primitives/select'
export {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogClose,
  DialogCloseButton,
  DialogFooter,
  type DialogContentProps,
} from './primitives/dialog'
export { Tabs, TabsList, TabsTrigger, TabsContent } from './primitives/tabs'
export { Badge, type BadgeTone, type BadgeProps } from './primitives/badge'
export {
  Menu,
  MenuTrigger,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuRadioGroup,
  MenuRadioItem,
  MenuCheckboxItem,
} from './primitives/menu'
export {
  ContextMenu,
  ContextMenuTrigger,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
} from './primitives/context-menu'
export {
  Popover,
  PopoverTrigger,
  PopoverPortal,
  PopoverPositioner,
  PopoverPopup,
} from './primitives/popover'
export {
  ToastProvider,
  Toaster,
  useToast,
  type ToastTone,
  type ToastInput,
  type UseToastReturn,
} from './primitives/toast'
export { EmptyState, type EmptyStateProps } from './primitives/empty-state'
export { Skeleton, type SkeletonProps } from './primitives/skeleton'
export { ProgressBar, type ProgressBarProps } from './primitives/progress-bar'
export {
  Table,
  THead,
  TBody,
  TR,
  TH,
  TD,
  type THProps,
} from './primitives/table'
export { ListRow, type ListRowProps } from './primitives/list-row'
export { SidePanel, type SidePanelProps } from './primitives/side-panel'
export {
  DockedPanel,
  clampPanelPosition,
  type DockedPanelProps,
  type PanelPopout,
  type PanelPosition,
} from './primitives/docked-panel'
export {
  FORMER_MEMBER_MARKER,
  PersonName,
  formerMemberName,
} from './primitives/person-name'
export { KeyboardHint } from './primitives/keyboard-hint'
export { ObiterMark } from './primitives/obiter-mark'
export {
  AgentPresence,
  type AgentPresenceProps,
  type AgentPresenceState,
} from './primitives/agent-presence'
export type { IconProps, IconWeight } from './icons/icon-base'
export {
  MatterArtefactsTab,
  RedactTab,
  VerifyTab,
  type MatterArtefactsTabProps,
  type RedactTabProps,
  type VerifyTabProps,
  type WordAddinDocument,
  type WordAddinRedactionSpan,
  type WordAddinVerifyFinding,
  type WordAddinVerifyStatus,
} from './primitives/word-addin-tabs'
