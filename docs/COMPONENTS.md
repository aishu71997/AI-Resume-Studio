# Component Breakdown: AI Resume Studio

This document defines the reusable component architecture of **AI Resume Studio**, highlighting Radix accessibility, props interfaces, and rendering responsibilities.

---

## 1. Document Editor Layout Block (Dynamic Form Engine)

### Component: `components/resume/ResumeDesigner.tsx`
*   **Role**: Direct workflow coordinator. Manages active editing steps, triggers state syncing, and controls the secondary preview panel.
*   **Props Checklist**:
    ```typescript
    interface ResumeDesignerProps {
      initialData?: ResumeSchema;
      resumeId: string;
      onSave: (data: ResumeSchema) => Promise<void>;
    }
    ```
*   **Rendering Boundary**: Client Side (`"use client"`). Highly interactive, contains focus triggers and nested dynamic forms.

---

## 2. Dynamic Input Step Components

### Component: `components/resume/ExperienceStep.tsx`
*   **Role**: Coordinates list arrays containing nested workplace attributes (Company name, role, start/end date, action bullet points). Includes micro-triggers launching AI Rewrite suggestions.
*   **State Alignment**: React Hook Form using `useFieldArray`.

### Component: `components/resume/SkillsStep.tsx`
*   **Role**: Dynamic input supporting comma separations or keystroke entries. Accompanies a list of recommended or trending skills. Features the "Suggest Missing Skills" button which queries the Gemini intelligence model.
*   **Aesthetic Styling**: custom-nested tag blocks styled with rounded margins and individual click-to-delete indicators.

---

## 3. High-Fidelity Rendering & Simulator Blocks

### Component: `components/resume/PreviewPaper.tsx`
*   **Role**: Generates a high-precision digital mockup of the active document using customized responsive sizing rules. Translates pixel setups during screen resizes to match proper visual dimensions.
*   **Rendering Options**: Supports distinct stylesheets like `Modern Minimal` (spacious grid headings) and `Compact Executive` (top-aligned summary blocks).

### Component: `components/portfolio/LiveCustomizer.tsx`
*   **Role**: Hosts the live customizable viewport. Includes toggles for core portfolio visual templates, custom color schemes, typography sets, and is-live public toggles.
*   **Visual Structure**: Left panel contains interactive inputs; right panel embeds an isolated preview iframe rendering the user's public portfolio URL dynamically.

---

## 4. Analytical Feedback Components

### Component: `components/resume/AtsScoreCard.tsx`
*   **Role**: Shows detailed ATS evaluation scores, missing keyword suggestions, and positive attributes.
*   **Visual Highlights**: Includes a round gauge indicating percentages. Colors transition smoothly from red to orange and green as scores increase. Includes an interactive input to provide a custom target job description.
