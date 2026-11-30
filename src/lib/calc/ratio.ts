export interface Floor {
  name: string;
  area: number;
  includedInFar: boolean; // 용적률 산정에 포함
}

export interface RatioInput {
  siteArea: number;
  buildingArea: number;
  legalBc: number; // 법정 건폐율 상한(%)
  legalFar: number; // 법정 용적률 상한(%)
  floors: Floor[];
}

export interface RatioResult {
  bc: number; // 건폐율(%)
  far: number; // 용적률(%)
  gfa: number; // 연면적(전체)
  gfa2: number; // 용적률 산정용 연면적
  maxBuildingArea: number;
  maxGfa: number;
  restGfa: number;
  bcOk: boolean | null;
  farOk: boolean | null;
}

export function calcRatio(input: RatioInput): RatioResult {
  let gfa = 0;
  let gfa2 = 0;
  input.floors.forEach((f) => {
    if (isFinite(f.area)) {
      gfa += f.area;
      if (f.includedInFar) gfa2 += f.area;
    }
  });
  const bc = (input.buildingArea / input.siteArea) * 100;
  const far = (gfa2 / input.siteArea) * 100;
  const maxBuildingArea = (input.siteArea * input.legalBc) / 100;
  const maxGfa = (input.siteArea * input.legalFar) / 100;
  return {
    bc,
    far,
    gfa,
    gfa2,
    maxBuildingArea,
    maxGfa,
    restGfa: maxGfa - gfa2,
    bcOk: isFinite(bc) && isFinite(input.legalBc) ? bc <= input.legalBc + 1e-9 : null,
    farOk: isFinite(far) && isFinite(input.legalFar) ? far <= input.legalFar + 1e-9 : null,
  };
}
