import { useEffect } from "react";
import { Route, Routes, useLocation } from "react-router";
import { Navbar } from "@/components/navbar";
import { Sidebar } from "@/components/sidebar";
import { OrbitPanel } from "@/components/orbit-panel";
import { getPageMeta } from "@/site";
import Home from "@/pages/home";
import Introduction from "@/pages/docs/introduction";
import Installation from "@/pages/docs/installation";
import AiAgentsPage from "@/pages/docs/ai-agents";
import Theming from "@/pages/docs/theming";
import Motion from "@/pages/docs/motion";
import ButtonPage from "@/pages/docs/components/button";
import ResponsiveSheetPage from "@/pages/docs/components/responsive-sheet";
import BadgePage from "@/pages/docs/components/badge";
import CardPage from "@/pages/docs/components/card";
import DialogPage from "@/pages/docs/components/dialog";
import DropdownMenuPage from "@/pages/docs/components/dropdown-menu";
import InputPage from "@/pages/docs/components/input";
import TabsPage from "@/pages/docs/components/tabs";
import CalendarPage from "@/pages/docs/components/calendar";
import DatePickerPage from "@/pages/docs/components/date-picker";
import ColorPickerPage from "@/pages/docs/components/color-picker";
import FieldPage from "@/pages/docs/components/field";
import PaginationPage from "@/pages/docs/components/pagination";
import PopoverPage from "@/pages/docs/components/popover";
import SelectPage from "@/pages/docs/components/select";
import TablePage from "@/pages/docs/components/table";
import ToastPage from "@/pages/docs/components/toast";
import SwitchPage from "@/pages/docs/components/switch";
import CheckboxPage from "@/pages/docs/components/checkbox";
import RadioGroupPage from "@/pages/docs/components/radio-group";
import TextareaPage from "@/pages/docs/components/textarea";
import BottomNavigationPage from "@/pages/docs/components/bottom-navigation";
import SkeletonPage from "@/pages/docs/components/skeleton";
import AppShellPage from "@/pages/docs/components/app-shell";
import StatCardPage from "@/pages/docs/components/stat-card";
import CurrencyInputPage from "@/pages/docs/components/currency-input";
import EmptyStatePage from "@/pages/docs/components/empty-state";
import FileUploadPage from "@/pages/docs/components/file-upload";
import ImagePreviewPage from "@/pages/docs/components/image-preview";
import ImageUploadPage from "@/pages/docs/components/image-upload";
import ProgressPage from "@/pages/docs/components/progress";
import ComboboxPage from "@/pages/docs/components/combobox";
import AlertPage from "@/pages/docs/components/alert";
import ChoiceGridPage from "@/pages/docs/components/choice-grid";
import ComparisonListPage from "@/pages/docs/components/comparison-list";
import OTPFieldPage from "@/pages/docs/components/otp-field";
import ChartPage from "@/pages/docs/components/chart";
import TimelinePage from "@/pages/docs/components/timeline";
import BulkActionBarPage from "@/pages/docs/components/bulk-action-bar";
import PrintDocPage from "@/pages/docs/components/print";
import TooltipPage from "@/pages/docs/components/tooltip";
import VideoPlayerPage from "@/pages/docs/components/video-player";
import ConfirmDialogPage from "@/pages/docs/components/confirm-dialog";
import HelpHintPage from "@/pages/docs/components/help-hint";
import InputGroupPage from "@/pages/docs/components/input-group";
import DescriptionListPage from "@/pages/docs/components/description-list";
import ListPage from "@/pages/docs/components/list";
import BreadcrumbPage from "@/pages/docs/components/breadcrumb";
import PageHeaderPage from "@/pages/docs/components/page-header";
import AccordionPage from "@/pages/docs/components/accordion";
import CollapsiblePage from "@/pages/docs/components/collapsible";
import DateRangePickerPage from "@/pages/docs/components/date-range-picker";
import MonthPickerPage from "@/pages/docs/components/month-picker";
import TimeFieldPage from "@/pages/docs/components/time-field";
import NumberFieldPage from "@/pages/docs/components/number-field";
import ToggleGroupPage from "@/pages/docs/components/toggle-group";
import ChipPage from "@/pages/docs/components/chip";
import MultiSelectPage from "@/pages/docs/components/multi-select";
import TagInputPage from "@/pages/docs/components/tag-input";
import StepperPage from "@/pages/docs/components/stepper";
import AvatarPage from "@/pages/docs/components/avatar";
import SeparatorPage from "@/pages/docs/components/separator";
import SpinnerPage from "@/pages/docs/components/spinner";
import WebViewPage from "@/pages/docs/web-view";
import HapticsPage from "@/pages/docs/haptics";
import IconsPage from "@/pages/docs/icons";
import IllustrationsPage from "@/pages/docs/illustrations";
import { WebViewSetup } from "@registry/webview";
import NotFound from "@/pages/not-found";
import { FrameView, getFrameId } from "@/components/frame";

/** Keeps the tab title right during client-side use (prerendered pages already have it). */
function TitleSync() {
  const { pathname } = useLocation();
  useEffect(() => {
    document.title = getPageMeta(pathname).title;
  }, [pathname]);
  return null;
}

function DocRoutes() {
  return (
    <Routes>
      <Route path="/docs" element={<Introduction />} />
      <Route path="/docs/installation" element={<Installation />} />
      <Route path="/docs/ai-agents" element={<AiAgentsPage />} />
      <Route path="/docs/theming" element={<Theming />} />
      <Route path="/docs/motion" element={<Motion />} />
      <Route path="/docs/icons" element={<IconsPage />} />
      <Route path="/docs/illustrations" element={<IllustrationsPage />} />
      <Route path="/docs/components/button" element={<ButtonPage />} />
      <Route
        path="/docs/components/responsive-sheet"
        element={<ResponsiveSheetPage />}
      />
      <Route path="/docs/components/badge" element={<BadgePage />} />
      <Route path="/docs/components/card" element={<CardPage />} />
      <Route path="/docs/components/dialog" element={<DialogPage />} />
      <Route path="/docs/components/dropdown-menu" element={<DropdownMenuPage />} />
      <Route path="/docs/components/input" element={<InputPage />} />
      <Route path="/docs/components/tabs" element={<TabsPage />} />
      <Route path="/docs/components/calendar" element={<CalendarPage />} />
      <Route path="/docs/components/color-picker" element={<ColorPickerPage />} />
      <Route path="/docs/components/date-picker" element={<DatePickerPage />} />
      <Route path="/docs/components/field" element={<FieldPage />} />
      <Route path="/docs/components/pagination" element={<PaginationPage />} />
      <Route path="/docs/components/popover" element={<PopoverPage />} />
      <Route path="/docs/components/select" element={<SelectPage />} />
      <Route path="/docs/components/table" element={<TablePage />} />
      <Route path="/docs/components/toast" element={<ToastPage />} />
      <Route path="/docs/components/switch" element={<SwitchPage />} />
      <Route path="/docs/components/checkbox" element={<CheckboxPage />} />
      <Route path="/docs/components/radio-group" element={<RadioGroupPage />} />
      <Route path="/docs/components/textarea" element={<TextareaPage />} />
      <Route path="/docs/components/bottom-navigation" element={<BottomNavigationPage />} />
      <Route path="/docs/components/skeleton" element={<SkeletonPage />} />
      <Route path="/docs/components/app-shell" element={<AppShellPage />} />
      <Route path="/docs/components/stat-card" element={<StatCardPage />} />
      <Route path="/docs/components/currency-input" element={<CurrencyInputPage />} />
      <Route path="/docs/components/empty-state" element={<EmptyStatePage />} />
      <Route path="/docs/components/file-upload" element={<FileUploadPage />} />
      <Route path="/docs/components/progress" element={<ProgressPage />} />
      <Route path="/docs/components/image-preview" element={<ImagePreviewPage />} />
      <Route path="/docs/components/image-upload" element={<ImageUploadPage />} />
      <Route path="/docs/components/combobox" element={<ComboboxPage />} />
      <Route path="/docs/components/alert" element={<AlertPage />} />
      <Route path="/docs/components/choice-grid" element={<ChoiceGridPage />} />
      <Route path="/docs/components/comparison-list" element={<ComparisonListPage />} />
      <Route path="/docs/components/otp-field" element={<OTPFieldPage />} />
      <Route path="/docs/components/chart" element={<ChartPage />} />
      <Route path="/docs/components/timeline" element={<TimelinePage />} />
      <Route path="/docs/components/bulk-action-bar" element={<BulkActionBarPage />} />
      <Route path="/docs/components/print" element={<PrintDocPage />} />
      <Route path="/docs/components/tooltip" element={<TooltipPage />} />
      <Route path="/docs/components/video-player" element={<VideoPlayerPage />} />
      <Route path="/docs/components/confirm-dialog" element={<ConfirmDialogPage />} />
      <Route path="/docs/components/help-hint" element={<HelpHintPage />} />
      <Route path="/docs/components/input-group" element={<InputGroupPage />} />
      <Route path="/docs/components/description-list" element={<DescriptionListPage />} />
      <Route path="/docs/components/list" element={<ListPage />} />
      <Route path="/docs/components/breadcrumb" element={<BreadcrumbPage />} />
      <Route path="/docs/components/page-header" element={<PageHeaderPage />} />
      <Route path="/docs/components/accordion" element={<AccordionPage />} />
      <Route path="/docs/components/collapsible" element={<CollapsiblePage />} />
      <Route path="/docs/components/date-range-picker" element={<DateRangePickerPage />} />
      <Route path="/docs/components/month-picker" element={<MonthPickerPage />} />
      <Route path="/docs/components/time-field" element={<TimeFieldPage />} />
      <Route path="/docs/components/number-field" element={<NumberFieldPage />} />
      <Route path="/docs/components/toggle-group" element={<ToggleGroupPage />} />
      <Route path="/docs/components/chip" element={<ChipPage />} />
      <Route path="/docs/components/multi-select" element={<MultiSelectPage />} />
      <Route path="/docs/components/tag-input" element={<TagInputPage />} />
      <Route path="/docs/components/stepper" element={<StepperPage />} />
      <Route path="/docs/components/avatar" element={<AvatarPage />} />
      <Route path="/docs/components/separator" element={<SeparatorPage />} />
      <Route path="/docs/components/spinner" element={<SpinnerPage />} />
      <Route path="/docs/web-view" element={<WebViewPage />} />
      <Route path="/docs/haptics" element={<HapticsPage />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export function App() {
  const { pathname, search } = useLocation();

  // The landing page has its own full-screen layout, without the docs chrome.
  if (pathname === "/") {
    return (
      <>
        <TitleSync />
        <Home />
      </>
    );
  }

  // The Phone tab's iframe: the same page, showing only one preview (see components/frame.tsx).
  const frame = getFrameId(search);
  if (frame) {
    return (
      <FrameView id={frame}>
        <DocRoutes />
      </FrameView>
    );
  }

  return (
    <>
      <TitleSync />
      {/* Keyboard-aware sheets and the live readout on the Web View page */}
      <WebViewSetup />
      <Navbar />
      <Sidebar />
      <OrbitPanel />
      <main className="mt-16 min-h-[calc(100vh-4rem)] md:ml-64">
        <DocRoutes />
      </main>
    </>
  );
}
