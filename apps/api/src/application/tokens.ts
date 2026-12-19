/**
 * رموز حقن الاعتماديات — يملكها جذر التركيب (Composition Root)
 * حتى تبقى طبقتا النطاق والتطبيق نظيفتين تمامًا من أي أطر عمل.
 */
export const APP_CONFIG = Symbol('APP_CONFIG');
export const CLOCK = Symbol('CLOCK');
export const ID_GENERATOR = Symbol('ID_GENERATOR');

export const PROCEDURE_REPOSITORY = Symbol('PROCEDURE_REPOSITORY');
export const CORRECTION_REPORT_REPOSITORY = Symbol('CORRECTION_REPORT_REPOSITORY');
