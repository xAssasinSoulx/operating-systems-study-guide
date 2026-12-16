import { HashRouter, Route, Routes } from "react-router-dom"
import { TooltipProvider } from "@/components/ui/tooltip"
import { Shell } from "./components/Shell"
import { ProgressProvider } from "./lib/progress"
import { CardDeck, CardsHome } from "./pages/CardsPage"
import { Dashboard } from "./pages/Dashboard"
import { WorkbookPage } from "./pages/WorkbookPage"
import { ReviewPage } from "./pages/ReviewPage"
import { ExamPage } from "./pages/ExamPage"
import { FormulaPage } from "./pages/FormulaPage"
import { LabsHome } from "./pages/labs/LabsHome"
import { BankerLab } from "./pages/labs/BankerLab"
import { MemoryLab } from "./pages/labs/MemoryLab"
import { PageLab } from "./pages/labs/PageLab"
import { SchedulingLab } from "./pages/labs/SchedulingLab"
import { SyncLab } from "./pages/labs/SyncLab"
import { OfficialSamplePage } from "./pages/OfficialSamplePage"
import { QuizHome, QuizSession } from "./pages/QuizPage"
import { StudyIndex, StudyPage } from "./pages/StudyPage"

export default function App() {
  return (
    <ProgressProvider>
      <TooltipProvider>
        <HashRouter>
          <Shell>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/study" element={<StudyIndex />} />
              <Route path="/study/:moduleId" element={<StudyPage />} />
              <Route path="/study/:moduleId/:sectionId" element={<StudyPage />} />
              <Route path="/quiz" element={<QuizHome />} />
              <Route path="/quiz/:moduleId" element={<QuizSession />} />
              <Route path="/workbook/:problemId?" element={<WorkbookPage />} />
              <Route path="/review" element={<ReviewPage />} />
              <Route path="/exam" element={<ExamPage />} />
              <Route path="/sample" element={<OfficialSamplePage />} />
              <Route path="/cards" element={<CardsHome />} />
              <Route path="/cards/:moduleId" element={<CardDeck />} />
              <Route path="/formulas" element={<FormulaPage />} />
              <Route path="/labs" element={<LabsHome />} />
              <Route path="/labs/scheduling" element={<SchedulingLab />} />
              <Route path="/labs/pages" element={<PageLab />} />
              <Route path="/labs/memory" element={<MemoryLab />} />
              <Route path="/labs/banker" element={<BankerLab />} />
              <Route path="/labs/sync" element={<SyncLab />} />
              <Route path="*" element={<Dashboard />} />
            </Routes>
          </Shell>
        </HashRouter>
      </TooltipProvider>
    </ProgressProvider>
  )
}
