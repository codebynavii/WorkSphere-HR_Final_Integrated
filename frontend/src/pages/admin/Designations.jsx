import SimpleCrudManager from '../../components/SimpleCrudManager';
import { designationService } from '../../services/departmentService';

export default function Designations() {
  return (
    <SimpleCrudManager
      title="Designations"
      subtitle="Configure job titles used across your organization"
      service={designationService}
      itemLabel="Designation"
      addLabel="Add Designation"
    />
  );
}
