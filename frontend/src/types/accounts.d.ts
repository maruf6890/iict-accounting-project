export interface GLIndexItem {
  serial: number | null;
  code: string | null;
  title_en: string;
  title_bn: string;
  pageRange: string | null;
}
 
export interface CapitalExpenditureSection {
  fixedAssets: GLIndexItem[];
}
 
export interface GLIndexDocument {
  meta: {
    title_en: string;
    title_bn: string;
    source: string;
  };
  sections: {
    income: GLIndexItem[];
    liabilities: GLIndexItem[];
    expenditure: GLIndexItem[];
    capitalExpenditure: CapitalExpenditureSection;
    otherMiscellaneousExpenditure: GLIndexItem[];
    currentAssets: GLIndexItem[];
  };
}