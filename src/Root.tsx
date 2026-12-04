import React from "react";
import { Composition } from "remotion";
import { FilmPlan, planMeta, type Plan, type FilmPlanProps } from "./FilmPlan";
import demoPlan from "../plans/demo.json";
import { Film, DURATION } from "./Film";
import { Film20, DURATION20 } from "./Film20";
import { Film30, DURATION30 } from "./Film30";
import { Film60, DURATION60 } from "./Film60";
import { Film60v2, DURATION60v2 } from "./Film60v2";
import { Film60v3, DURATION60v3 } from "./Film60v3";
import { Film48, DURATION48 } from "./Film48";
import { Film48v2, DURATION48v2 } from "./Film48v2";
import { Film180, DURATION180 } from "./Film180";
import { Film180v2, DURATION180V2 } from "./Film180v2";
import { Film180v3, DURATION180V3 } from "./Film180v3";
import { Film180v4, DURATION180V4 } from "./Film180v4";
import { Film180v5, DURATION180V5 } from "./Film180v5";
import { Film120, DURATION120 } from "./Film120";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Film" component={Film} durationInFrames={DURATION} fps={60} width={1080} height={1920} />
    <Composition id="Film20" component={Film20} durationInFrames={DURATION20} fps={60} width={1920} height={1080} />
    <Composition id="Film30" component={Film30} durationInFrames={DURATION30} fps={60} width={1920} height={1080} />
    <Composition id="Film60" component={Film60} durationInFrames={DURATION60} fps={60} width={1920} height={1080} />
    <Composition id="Film60v2" component={Film60v2} durationInFrames={DURATION60v2} fps={60} width={1920} height={1080} />
    <Composition id="Film60v3" component={Film60v3} durationInFrames={DURATION60v3} fps={60} width={1920} height={1080} />
    <Composition id="Film48" component={Film48} durationInFrames={DURATION48} fps={60} width={1920} height={1080} />
    <Composition id="Film48v2" component={Film48v2} durationInFrames={DURATION48v2} fps={60} width={1920} height={1080} />
    <Composition id="Film180" component={Film180} durationInFrames={DURATION180} fps={60} width={1920} height={1080} />
    <Composition id="Film180v2" component={Film180v2} durationInFrames={DURATION180V2} fps={60} width={1920} height={1080} />
    <Composition id="Film180v3" component={Film180v3} durationInFrames={DURATION180V3} fps={60} width={1920} height={1080} />
    <Composition id="Film180v4" component={Film180v4} durationInFrames={DURATION180V4} fps={60} width={1920} height={1080} />
    <Composition id="Film180v5" component={Film180v5} defaultProps={{ lang: "ar" }} durationInFrames={DURATION180V5} fps={60} width={1920} height={1080} />
    <Composition id="Film120" component={Film120} defaultProps={{ lang: "ar" }} durationInFrames={DURATION120} fps={60} width={1920} height={1080} />

    {/* The generic engine: renders any plans/*.json with the full visual grammar. */}
    <Composition
      id="FilmPlan"
      component={FilmPlan}
      defaultProps={{ plan: demoPlan as unknown as Plan } as FilmPlanProps}
      calculateMetadata={planMeta}
      durationInFrames={1800}
      fps={60} width={1920} height={1080}
    />
  </>
);
