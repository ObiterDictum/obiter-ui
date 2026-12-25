export interface OverflowIssue {
  element: string
  container: string
  sides: string[]
}
export interface OverflowOptions {
  root?: string
  ignore?: readonly string[]
  allowScrollX?: readonly string[]
  tolerance?: number
}
export interface OverflowPage {
  viewportSize(): {
    width: number
    height: number
  } | null
  setViewportSize(size: { width: number; height: number }): Promise<void>
  evaluate<Result, Argument>(
    run: (argument: Argument) => Result | Promise<Result>,
    argument: Argument,
  ): Promise<Result>
}
export declare const OVERFLOW_VIEWPORTS: readonly [
  {
    readonly width: 1440
    readonly height: 900
  },
  {
    readonly width: 390
    readonly height: 844
  },
]
export declare function findOverflow({
  root,
  ignore,
  allowScrollX,
  tolerance,
}: OverflowOptions): OverflowIssue[]
export declare function overflowReport(
  width: number,
  issues: readonly OverflowIssue[],
): string
export declare function expectNoOverflow(
  page: OverflowPage,
  options?: OverflowOptions,
): Promise<void>
