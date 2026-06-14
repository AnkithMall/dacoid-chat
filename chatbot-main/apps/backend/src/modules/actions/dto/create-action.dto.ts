export class CreateActionDto {
    toolId: string;
    asst_id: string;
    action_type: string;
    label: string;
    trigger: string;
    fields: { name: string; value: string }[];
}