export const filterOptions = [
    { label: 'Trạng thái: tất cả', value: 'all' },
    { label: 'Trạng thái: hoạt động', value: 'true' },
    { label: 'Trạng thái: ngừng hoạt động', value: 'false' },
]

export const createFilterOptions = (userCode: string) => {
    let options = [...filterOptions];

    if (userCode === 'erp.nimda') {
        options.push({ label: 'Trạng thái: đã xóa', value: 'delete' });
    }

    return options;
};