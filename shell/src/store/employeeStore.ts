// Backward-compatibility shim for mfe-employee-portfolio.
// Uses const assignments (not re-exports) so Rollup creates a real chunk for this module.
import { useCurrentEmployee, useIsLoadingPerson } from './personStore';
export type { EmployeeProfile } from './personStore';

/** שם ישן ל-useCurrentEmployee — העובד הנבחר או null */
export const useEmployee = useCurrentEmployee;
/** שם ישן ל-useIsLoadingPerson — האם אדם בטעינה */
export const useEmployeeLoading = useIsLoadingPerson;
