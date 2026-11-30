// 공부(등기부·토지대장·건축물대장·토지이용계획확인서) 글자에서 같은 항목을 뽑아 서로 대조한다.
// AI를 쓰지 않는다(AI_IDEAS.md ★1). 문서마다 양식이 조금씩 달라, 못 찾은 항목은 추측하지 않고 비운다.

import { num } from '../format';
import { normDate } from '../date';

export type DocType = '등기부' | '토지대장' | '건축물대장' | '토지이용계획';

export const DOC_TYPE_LABELS: Record<DocType, string> = {
  등기부: '등기사항전부증명서(등기부등본)',
  토지대장: '토지대장',
  건축물대장: '건축물대장',
  토지이용계획: '토지이용계획확인서',
};

export type FieldKey = '소재지' | '지번' | '지목' | '면적' | '소유자' | '지분' | '구조' | '용도' | '층수' | '사용승인일' | '용도지역';

export const FIELD_LABELS: Record<FieldKey, string> = {
  소재지: '소재지',
  지번: '지번',
  지목: '지목',
  면적: '면적(㎡)',
  소유자: '소유자',
  지분: '지분',
  구조: '구조',
  용도: '용도',
  층수: '층수',
  사용승인일: '사용승인일',
  용도지역: '용도지역',
};

export type DocFields = Partial<Record<FieldKey, string>>;

export interface ParsedDocument {
  type: DocType;
  fields: DocFields;
  raw: string;
}

const ZONES =
  /(제[123]종(?:전용|일반)?주거지역|준주거지역|(?:중심|일반|근린|유통)상업지역|(?:전용|일반|준)공업지역|(?:보전|생산|자연)녹지지역|(?:계획|생산|보전)관리지역|농림지역|자연환경보전지역)/;

function label(text: string, re: RegExp): string | undefined {
  const m = re.exec(text);
  return m ? m[1].trim().replace(/\s+/g, ' ') : undefined;
}

function areaOf(text: string): string | undefined {
  const m = /([\d,]+(?:\.\d+)?)\s*(?:㎡|m²|m2|제곱미터)/.exec(text);
  return m ? m[1].replace(/,/g, '') : undefined;
}

function lotOf(addr: string | undefined): string | undefined {
  if (!addr) return undefined;
  const m = /((?:산\s?)?\d+(?:-\d+)?)(?:\s*번지)?\s*$/.exec(addr.trim());
  return m ? m[1] : undefined;
}

function parseRegistryFields(text: string): DocFields {
  const 소재지 = label(text, /\[(?:토지|건물|집합건물)\]\s*([^\n]+)/) ?? label(text, /소재지번\s*[:：]?\s*([^\n]+)/);
  const owners = [...text.matchAll(/소유자\s*[:：]?\s*([가-힣A-Za-z()㈜·]{2,20})/g)];
  const 소유자 = owners.length ? owners[owners.length - 1][1] : undefined; // 갑구에서 가장 나중(최신) 소유자
  const 지분 = label(text, /지분\s*([\d]+\s*분의\s*[\d]+)/);
  return {
    소재지,
    지번: lotOf(소재지),
    지목: label(text, /지목\s*[:：]?\s*(대|전|답|임야|과수원|목장용지|광천지|염전|공장용지|학교용지|도로|하천|제방|구거|유지|잡종지)/),
    면적: areaOf(text),
    소유자,
    지분,
  };
}

function parseLandRegisterFields(text: string): DocFields {
  const 소재지 = label(text, /(?:토지소재|소재)\s*[:：]?\s*([^\n]+)/);
  return {
    소재지,
    지번: label(text, /지번\s*[:：]?\s*((?:산\s?)?\d+(?:-\d+)?)/) ?? lotOf(소재지),
    지목: label(text, /지목\s*[:：]?\s*(대|전|답|임야|과수원|목장용지|광천지|염전|공장용지|학교용지|도로|하천|제방|구거|유지|잡종지)/),
    면적: areaOf(text),
    소유자: label(text, /소유자\s*[:：]?\s*([가-힣A-Za-z()㈜·]{2,20})/),
  };
}

function parseBuildingRegisterFields(text: string): DocFields {
  const 소재지 = label(text, /대지위치\s*[:：]?\s*([^\n]+)/);
  return {
    소재지,
    지번: lotOf(소재지),
    구조: label(text, /구\s*조\s*[:：]?\s*([^\n,]{2,30})/),
    용도: label(text, /주\s*용도\s*[:：]?\s*([^\n,]{2,30})/),
    층수: label(text, /(지상\s*\d+\s*층[^\n,]{0,10}(?:지하\s*\d+\s*층)?|지하\s*\d+\s*층[^\n,]{0,10}지상\s*\d+\s*층)/),
    사용승인일: normDate(label(text, /사용승인일\s*[:：]?\s*([^\n]+)/) ?? '') || undefined,
    면적: areaOf(text),
  };
}

function parseLandUsePlanFields(text: string): DocFields {
  const 소재지 = label(text, /소재지\s*[:：]?\s*([^\n]+)/);
  return {
    소재지,
    지번: lotOf(소재지),
    지목: label(text, /지목\s*[:：]?\s*(대|전|답|임야|과수원|목장용지|광천지|염전|공장용지|학교용지|도로|하천|제방|구거|유지|잡종지)/),
    면적: areaOf(text),
    용도지역: label(text, ZONES),
  };
}

export function parseDocumentText(type: DocType, text: string): ParsedDocument {
  const fields: DocFields =
    type === '등기부'
      ? parseRegistryFields(text)
      : type === '토지대장'
        ? parseLandRegisterFields(text)
        : type === '건축물대장'
          ? parseBuildingRegisterFields(text)
          : parseLandUsePlanFields(text);
  (Object.keys(fields) as FieldKey[]).forEach((k) => {
    if (!fields[k]) delete fields[k];
  });
  return { type, fields, raw: text.replace(/\s+/g, ' ').trim().slice(0, 4000) };
}

export interface FieldMismatch {
  field: FieldKey;
  values: { type: DocType; value: string }[];
}

function normalizeForCompare(field: FieldKey, value: string): string {
  if (field === '면적') {
    const n = num(value);
    return isFinite(n) ? n.toFixed(2) : value;
  }
  if (field === '소재지') return value.replace(/\s+/g, '');
  return value.trim();
}

// 문서 2개 이상이 같은 항목을 보고했을 때 값이 다르면 불일치로 본다.
export function compareDocuments(docs: ParsedDocument[]): FieldMismatch[] {
  const fieldKeys = Object.keys(FIELD_LABELS) as FieldKey[];
  const mismatches: FieldMismatch[] = [];
  for (const field of fieldKeys) {
    const values = docs.filter((d) => d.fields[field]).map((d) => ({ type: d.type, value: d.fields[field] as string }));
    if (values.length < 2) continue;
    const normalized = new Set(values.map((v) => normalizeForCompare(field, v.value)));
    if (normalized.size > 1) mismatches.push({ field, values });
  }
  return mismatches;
}
