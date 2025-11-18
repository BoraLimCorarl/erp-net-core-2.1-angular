import { Component, OnInit, Injector, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import {
    PropertyServiceProxy, GetPropertyListInput,
    GetPropertyValueListInput, PropertyDetailOutput, EntityDto, AddPropertyValueInput, EditPropertyValueInput
} from '@shared/service-proxies/service-proxies';
import { Paginator } from 'primeng/components/paginator/paginator';
import { DataTable } from 'primeng/components/datatable/datatable';
import { CreateItemPropertyModalComponent } from './create-modal.component';
import { EditItemPropertyModalComponent } from './edit-modal.component';
import { ImportExcelPropertyComponent } from '@app/main/items/import-excel-property.component';
import { finalize } from 'rxjs/operators';
import { AppConsts } from '@shared/AppConsts';
import { Title } from '@angular/platform-browser';
import { ConfirmPopupComponent } from '@app/shared/common/custom/confirm-popup.component';
import { ImportExcelPropertyUpdateComponent } from './import-excel-property-update.component';

@Component({
  selector: 'app-item-properties',
  templateUrl: './item-properties.component.html',
  styleUrls: ['./item-properties.component.css'],
  animations: [appModuleAnimation()]
})
export class ItemPropertiesComponent extends AppComponentBase implements OnInit {

    canExportProperty: boolean = this.permission.isGranted(PermissionName.tenant.setup.itemProperties.export);
    canImportprperty: boolean = this.permission.isGranted(PermissionName.tenant.setup.itemProperties.import);
    @ViewChild('dataTable') dataTable: DataTable;
    @ViewChild('paginator') paginator: Paginator;
    @ViewChild('createModal') createModal: CreateItemPropertyModalComponent;
    @ViewChild('editModal') editModal: EditItemPropertyModalComponent;
    @ViewChild('confirmPopup') confirmModal: ConfirmPopupComponent;
    @ViewChild('confirmPopupValue') confirmModalValue: ConfirmPopupComponent;
    
    propertyLoading: boolean;
    valueLoading: boolean;
    canCreate: boolean = this.permission.isGranted(PermissionName.tenant.setup.itemProperties.create);
    canEdit: boolean = this.permission.isGranted(PermissionName.tenant.setup.itemProperties.update);
    canDelete: boolean = this.permission.isGranted(PermissionName.tenant.setup.itemProperties.delete);
    canDisable: boolean = this.permission.isGranted(PermissionName.tenant.setup.itemProperties.disable);
    canEnable: boolean = this.permission.isGranted(PermissionName.tenant.setup.itemProperties.enable);
    canViewItem: boolean = this.permission.isGranted(PermissionName.tenant.setup.itemProperties.get);
    @ViewChild('uploadModalProperty') uploadModalProperty: ImportExcelPropertyComponent;
    @ViewChild('uploadModalUpdateProperty') uploadModalUpdateProperty: ImportExcelPropertyUpdateComponent;
    filter: GetPropertyListInput;
    valueFilter: GetPropertyValueListInput;
    entity: EntityDto;
    properties: PropertyDetailOutput[];
    values: Array<any>;//PropertyValueDetailOutput[];
    addValueProperty: AddPropertyValueInput;
    selected: number;
    filterPropertyValue: string;
    filterProperty: string;
    totalCount = 0;
    property: PropertyDetailOutput;
    id: any;
    index: number;
    constructor(injector: Injector, private _propertyService: PropertyServiceProxy, private titleService: Title) {
        super(injector);
        this.titleService.setTitle(this.l("ItemProperties") + this.corarlApp);
    }

    ngOnInit() {
        this.filter = new GetPropertyListInput();
        this.entity = new EntityDto();
        this.property = new PropertyDetailOutput();
        this.valueFilter = new GetPropertyValueListInput();
        this.addValueProperty = new AddPropertyValueInput();
        this.getLists();
    }

    getLists(): void {
        this.propertyLoading = true;
        this.selected = this.selected ? this.selected : 0;
        this._propertyService.getList(
            this.filter.filter
        ).subscribe((result) => {
            this.properties = result.items;
            this.propertyLoading = false;
            if (this.properties.length > 0) {
                this.property = this.property.name != null ? this.property : this.properties[0];
                this.getValue(this.property, this.selected);
            }
        });
    }

    filterSubmit(): void {
        this.filter.filter = this.filterProperty;
        this.getLists();
    }

    filterSubmitPropertyValue(): void {
        this.valueFilter.filter = this.filterPropertyValue;
        this.getValue(this.property, this.selected);
    }

    importExcelProperty() {
        this.uploadModalProperty.show();
    }
    importExcelUpdateProperty() {
        this.uploadModalUpdateProperty.show();
    }

    exportExcelProperty() {
        this.primengTableHelper.isLoading = true;
        this._propertyService.exportExcel()
            .pipe(finalize(() => this.primengTableHelper.isLoading = false))
            .subscribe(t => {
                // download file from server
                window.location.href = AppConsts.remoteServiceBaseUrl + t.fileUrl;
            });
    }

    private getValue(property: PropertyDetailOutput, index: number): void {
        //if (this.selected === index) return;//verify user click the same row no need to call api
        this.selected = index;
        this.valueFilter.skipCount = 0;
        this.valueLoading = true;
        this.valueFilter.propertyId = property.id;
        this.property = property;
        this._propertyService.getValues(
            this.valueFilter.propertyId,
            this.valueFilter.isActive,
            this.valueFilter.filter,
            this.valueFilter.sorting,
            this.valueFilter.maxResultCount,
            this.valueFilter.skipCount
        ).subscribe((result) => {
            this.valueLoading = false;
            this.values = result.items;
            this.totalCount = result.totalCount;
        });
    }

    addValue() {
        this.createModal.show(true, this.property);
    }


    loadMore() {
        this.valueFilter.skipCount = this.values.length;
        this.valueLoading = true;
        this._propertyService.getValues(
            this.valueFilter.propertyId,
            this.valueFilter.isActive,
            this.valueFilter.filter,
            this.valueFilter.sorting,
            this.valueFilter.maxResultCount,
            this.valueFilter.skipCount
        ).subscribe((result) => {
            this.valueLoading = false;
            this.values = this.values.concat(result.items);
            this.totalCount = result.totalCount;
        });
    }

    createNewItem(): void {
        this.createModal.show();
    };

    edit(params: any): void {
        let copyParams = Object.assign({}, params);
        this.editModal.show(copyParams);
    }

    addAddValue() {
        this.values.push({ value: "", isEdit: true, default: true, isCreate: true});
    }
    close(params, index:number) {//x.isCreate=false;x.value = x.temp; 
        if (params.isCreate) {
            this.values.splice(index, 1);
        } else {
            this.values[index].value = params.temp;
            this.values[index].isEdit = false;
            this.values[index].default = false;
            this.values[index].isDefault = false;
            this.filterSubmitPropertyValue();
        }
    }
    saveValue(x: any, index: number) {
        this.valueLoading = true;
        this.addValueProperty.propertyId = this.valueFilter.propertyId;
        this.addValueProperty.value = x.value;      
        if (x.id) {
            x.propertyId = this.valueFilter.propertyId;
            var data = new EditPropertyValueInput(x);
     
            data.propertyId =this.valueFilter.propertyId;            
            this._propertyService.editValue(data)
            .pipe(finalize(() => this.valueLoading = false))
            .subscribe((result) => {

                this.getValue(this.property, this.selected);
                this.notify.info(this.l('SavedSuccessfully'));
            });
        } else {
            this._propertyService.addValue(this.addValueProperty)
            .pipe(finalize(() => this.valueLoading = false))
            .subscribe((result) => {
                this.values[index] = result;            
                this.values[index].isCreate = false;
                this.notify.info(this.l('SavedSuccessfully'));
            });
        }
    }

    //deleteValue(params: any, index): void {
    //    this.message.confirm(
    //        this.l('DeleteWarningMessage', params.value),
    //        (isConfirmed) => {
    //            if (isConfirmed) {
    //                this.entity.id = params.id;
    //                this._propertyService.deleteValue(this.entity.id).subscribe((result) => {
    //                    this.values.splice(index, 1);
    //                    this.notify.info(this.l('SavedSuccessfully'));
    //                });
    //            }
    //        }
    //    );
    //}

    deleteValue(params: any, index: number): void {
        this.id = params.id;
        this.index = index;
        this.confirmModalValue.show();
    }

    confirmValue() {
        this.primengTableHelper.showLoadingIndicator();
        this._propertyService.deleteValue(this.id)
            .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
            .subscribe(() => {
                this.values.splice(this.index, 1);
                this.notify.success(this.l('SuccessfullyDeleted'));
            });
    }

    disable(params: any, index: number): void {
        this.message.confirm(
            this.l('DisableWarningMessage', params.name),
            (isConfirmed) => {
                if (isConfirmed) {
                    this.entity.id = params.id;
                    this._propertyService.disable(this.entity).subscribe((result) => {
                        this.properties[index].isActive = false;
                        this.notify.info(this.l('SavedSuccessfully'));
                    });
                }
            }
        );
    }

    enable(params: any, index: number): void {
        this.message.confirm(
            this.l('EnableWarningMessage', params.name),
            (isConfirmed) => {
                if (isConfirmed) {
                    this.entity.id = params.id;
                    this._propertyService.enable(this.entity).subscribe((result) => {
                        this.properties[index].isActive = true;
                        this.notify.info(this.l('SavedSuccessfully'));
                    });
                }
            }
        );
    }


    //delete(params: any, index: number): void {
    //    this.message.confirm(
    //        this.l('DeleteWarningMessage', params.name),
    //        (isConfirmed) => {
    //            if (isConfirmed) {
    //                this.entity.id = params.id;
    //                this._propertyService.delete(this.entity.id).subscribe((result) => {
    //                    this.properties.splice(index, 1);
    //                    this.selected = null;
    //                    this.values = null;
    //                });
    //            }
    //        }
    //    );
    //}


    delete(params: any, index: number): void {
        this.id = params.id;
        this.index = index;
        this.confirmModal.show();
    }

    confirm() {
        this.primengTableHelper.showLoadingIndicator();
        this._propertyService.delete(this.id)
            .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
            .subscribe(() => {
                this.properties.splice(this.index, 1);
                this.selected = null;
                this.values = null;
                this.notify.success(this.l('SuccessfullyDeleted'));
            });
    }

}
