import SimpleCrudManager from '../../components/SimpleCrudManager';
import { departmentService } from '../../services/departmentService';

export default function Departments() {
  return (
    <SimpleCrudManager
      title="Departments"
      subtitle="Configure the departments that make up your organization"
      service={departmentService}
      itemLabel="Department"
      addLabel="Add Department"
    />
  );
}
