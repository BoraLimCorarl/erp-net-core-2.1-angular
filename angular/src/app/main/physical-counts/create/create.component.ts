import { Component, OnInit, Injector, ViewChild } from '@angular/core';
import { PdfPreviewComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { NgForm } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import * as moment from 'moment';
import {
    ReportServiceProxy, PhysicalCountServiceProxy,
    CreatePhysicalCountInput, CreateOrUpdatePhysicalItemInput, GetInventoryInput, GetListFindLockInput, GetListLockOutput, LockServiceProxy, CalculatePhysicalCountInput, EntityDtoOfGuid, GetListPropertyFilter, PhysicalCountSettingDto
} from '@shared/service-proxies/service-proxies';

import { ItemComboComponent } from '@app/main/shared/item-combo.component';
import { finalize } from 'rxjs/operators';
import { InventoryInputFilter } from '@app/main/dto/inventoryInputDto';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import { AppConsts } from '../../../../shared/AppConsts';
import { PermissionName } from '../../../shared/common/auth/permission-name.component';

@Component({
    selector: 'app-create',
    templateUrl: './create.component.html',
    styleUrls: ['./create.component.css'],
    animations: [appModuleAnimation()]
})
export class CreatePhysicalCountComponent extends PdfPreviewComponentBase implements OnInit {
   
    @ViewChild('itemCombo') itemCombo: ItemComboComponent;

    isSubmitted: boolean = false;
    saving: boolean = false;
    errorList: Array<string> = [];
    date: Date = new Date();
    inventoryInputFilter: GetInventoryInput;
    itemList: any[];
    locationId: number;
    disableItem: boolean = false;
    classId: string;
    locationItemFilter: Array<number> = [];
    itemObj: any;
    propertyList: GetListPropertyFilter[] = [];
    status: string;
    index: number;
    qty: number = 1;
    model: CreatePhysicalCountInput;
    loadingList: boolean;
    isAutoSequence: boolean = false;

    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    lockInput : GetListFindLockInput = new GetListFindLockInput();
    itemListsLock : GetListLockOutput[];
    isConfirm: boolean = false;
    isValidate: boolean = false;

    canSeePrice: boolean = this.permission.isGranted(PermissionName.tenant.inventory.physical.seePrice);
    canSyncInventory: boolean = this.permission.isGranted(PermissionName.tenant.inventory.physical.syncInventory);

    columnSetting: PhysicalCountSettingDto;

    constructor(injector: Injector,
        private _physicalCountService: PhysicalCountServiceProxy,
        private _lockService: LockServiceProxy,
        private titleService: Title
    ) {
        super(injector);
        this.titleService.setTitle(this.l("CreateNewPhysicalCount") + this.corarlApp);
    }

    updateStatus(status) {
        this.model.status = status;
    }

    ngOnInit() {
        this.initVariable();
        this.itemListsLock = Array<GetListLockOutput>();
        this.lockInput.transactionLockType = [12];
        this.getLockTransaction();

        this.getSetting();
    }

    getSetting() {
        
        this.saving = true;

        this._physicalCountService.getSetting()
            .pipe(finalize(() => this.saving = false))
            .subscribe((result) => {
                if (result) this.columnSetting = result;
            });

    }

    confirmPassword(form: NgForm,bool: boolean, event?: number){
        this.isConfirm = true;
        this.isValidate = true;      
        this.model.isConfirm = this.isConfirm;
        this.model.permissionLockId = event;
        this.isSubmitted = true;
        if (form.valid && this.classId
            && this.locationId
            && this.itemList.length > 0
        ) {
            this.save(form, bool);
        } else {
            this.scrollTop();
        }
    }  

    confirm(params: any) {  
        //validate lock     
        if(this.itemListsLock){
            for(let lock of this.itemListsLock){
                let lockDate = moment(new Date(lock.lockDate.year(), lock.lockDate.month(), lock.lockDate.date(), 0, 0, 0));
                let orderDate = moment(params.date);
                let days = orderDate.diff(lockDate, "days");

                let checks = lock.permissionLocks == undefined ? undefined :
                    lock.permissionLocks.filter(s =>
                        s.lockAction == 1 &&
                        s.locationId == this.locationId &&
                        s.permissionDate != undefined &&
                        orderDate.year() == s.permissionDate.year() &&
                        orderDate.month() == s.permissionDate.month() &&
                        orderDate.date() == s.permissionDate.date()
                    );

                if (days <= 0 && checks != undefined && checks.length) {
                    this.confirmPasswordModal.show(checks);
                    this.isValidate = true;
                    return;
                }else{this.isValidate = false;}
            }
        }            
    }
   
    getLockTransaction (){
        this.primengTableHelper.showLoadingIndicator();   
        this._lockService.find(       
            this.lockInput
        ).subscribe(result => {                         
             result.items.map(x => {
                let obj = GetListLockOutput.fromJS({
                    id : x.id,
                    lockDate : this.toLocalDate(x.lockDate) ,
                    isLock : x.isLock,
                    transactionLockTypeName: x.transactionLockTypeName,
                    transactionLockType: x.transactionLockType,
                    expiredTime : x.expiredTime,                    
                    permissionLocks: x.permissionLocks.map(s => {
                        s.permissionCodeGenerateDate = moment(this.toLocalDate(s.permissionCodeGenerateDate));
                        return s;
                    }),
                    generateDate: this.toLocalDate(x.generateDate),                     
                    password   : x.password,                    
                });
                this.itemListsLock.push(obj);
            });       
        });
       

    }

    initVariable() {
        let checkerAutoNo = this.appSession.tenant.autoSequenceDetail.find(x => {
            return x.documentTypeNumber == 18;
        });
        if ((checkerAutoNo != null || checkerAutoNo != undefined) && checkerAutoNo.customFormat == false) {
            this.isAutoSequence = true;
        }
        this.model = new CreatePhysicalCountInput();
        this.model.status = 2;
        this.inventoryInputFilter = new GetInventoryInput();
        this.status = this.l("Publish");
        this.itemList = Array<PhysicalItemList>();
        this.classId = this.appSession.tenant.classId ? String(this.appSession.tenant.classId) : undefined;
        if (this.appSession.tenant.defaultUserLocationId) {//assign if has default user location
            this.locationId = (this.appSession.tenant.defaultUserLocationId);
        } else {
            this.locationId = this.appSession.tenant.locationId ? (this.appSession.tenant.locationId) : undefined;
        }
    }

    syncStock(): void {
        this.loadingList = true;

        let input = new CalculatePhysicalCountInput();
        input.date = moment(this.date);
        input.locationId = this.locationId;
        input.exceptIds = [];
        input.itemIds = this.model.itemIds;

        this._physicalCountService.calculateStockBalance(input)
        .pipe(finalize(() => this.loadingList = false)).subscribe(x => {
            if(!this.itemList) this.itemList = [];
            x.map(t => {
                let item = this.itemList.find(f => f.itemId == t.itemId && f.lotId == t.lotId && (!t.batchNoId || t.batchNoId == f.batchNoId));
                if (item) {
                    item.itemName = t.itemName;
                    item.itemCode = t.itemCode;
                    item.lotName = t.lotName;
                    item.batchNo = t.batchNo;
                    item.qtyOnHand = t.qtyOnHand;
                    item.diffQty = this.trimRoundValue(t.qtyOnHand - item.countQty)
                }
                else {
                    t.diffQty = this.trimRoundValue(t.qtyOnHand - t.countQty);
                    this.itemList.push(t);
                }
            });

            //remove not match items
            this.itemList = this.itemList.filter(f => x.find(t => f.itemId == t.itemId && f.lotId == t.lotId && (!t.batchNoId || t.batchNoId == f.batchNoId) !== undefined));
        });
    }
    
    getSelectedItemChange(params) {
        this.itemObj = params.obj;
    }

    mapModel() {
        this.model.classId = Number(this.classId);
        this.model.locationId = Number(this.locationId);
        this.model.physicalCountDate = moment(this.toUTCDate(this.date));
        this.model.physicalCountItems = this.itemList.map((x, i) => {

            let obj = CreateOrUpdatePhysicalItemInput.fromJS({
                id: x.id,
                no: i + 1,
                itemId: x.itemId,
                lotId: x.lotId,
                batchNoId: x.batchNoId,
                qtyOnHand: x.qtyOnHand,
                countQty: x.countQty,
                diffQty: this.trimRoundValue(x.qtyOnHand - x.countQty),
                unitCost: x.unitCost,
                description: x.description,
            });
            return obj;
        });
    }
    
    private save(form, bool: boolean): void {
        this.saving = true;

        this.mapModel();

        this._physicalCountService.create(this.model)
            .pipe(finalize(() => this.saving = false))
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                if (bool) {
                    this.reset(form);
                } else {
                    this.backToPrevious();
                }
            });
    }


    locationChange(id) {
      
    }

    onDateChanged(date) {
        
    }

    onCountQtyChange(record, event) {
        if (event >= 0) {
            record.diffQty = this.trimRoundValue(record.qtyOnHand - record.countQty);
        }
    }

    savePrint(form: NgForm) {
        this.saving = true;

        this.mapModel();

        this._physicalCountService.createAndPrint(this.model)
            .pipe(finalize(() => {
                this.saving = false;
                this.reset(form);
                this.backToPrevious();
            }))
            .subscribe((result) => {
                let filePath = AppConsts.remoteServiceBaseUrl + result.fileUrl;
                this.showPreview(filePath);
            });
    }

   
    onSubmit(form: NgForm, bool: boolean, print = false) {
        this.isSubmitted = true;
        if (form.valid && this.classId
            && this.locationId
            && this.itemList.length > 0
        ) {
            this.confirm(this.model);
            if(this.isValidate == false ){
                if (print) {
                    this.savePrint(form);
                } else {
                    this.save(form, bool);
                }
            }
        } else {
            this.scrollTop();
        }
    }

    

    reset(form: NgForm) {
        form.reset();
        this.isSubmitted = false;
        // temp 
        let status = this.status;
        let statusNumber = this.model.status;
        this.initVariable();
        // assign back
        this.model.status = statusNumber;
        this.status = status;
    }

    close(form: NgForm): void {
        this.reset(form);
        this.backToPrevious();
    }
}

export class PhysicalItemList {
    id: string;
    itemName: string;
    itemId: string;
    itemCode: string;
    qtyOnHand: number;
    physicalCount: number;
    allowDelete: boolean;
    inventoryAccountId: string;
    unitCost: number;
    constructor(data?: PhysicalItemList) {
        if (data) {
            for (var property in data) {
                if (data.hasOwnProperty(property))
                    (<any>this)[property] = (<any>data)[property];
            }
        }
    }
}
