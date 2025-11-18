import { Component, OnInit, Injector, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { NgForm } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';

import * as moment from 'moment';
import {
    CreateOrUpdateTransferOrderItemInput, PhysicalCountServiceProxy,
    UpdatePhysicalCountInput, PhysicalCountDetailOutput, UpdatePhysicalCountInputStatus, CreateOrUpdatePhysicalItemInput, ReportServiceProxy, GetInventoryInput, GetListFindLockInput, GetListLockOutput, LockServiceProxy, CalculatePhysicalCountInput, EntityDtoOfGuid, GetListPropertyFilter, PhysicalCountSettingDto
} from '@shared/service-proxies/service-proxies';
import { ItemListDetailCustomDto } from '@app/main/dto/ItemList';
import { ItemComboComponent } from '@app/main/shared/item-combo.component';
import { finalize } from 'rxjs/operators';
import { PhysicalItemList } from '@app/main/physical-counts/create/create.component';
import { LocationComboComponent, LocationCustomDto } from '@app/main/shared/location-combo.component';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import { AppConsts } from '../../../../shared/AppConsts';
import { BsModalService } from '../../../../../node_modules/ngx-bootstrap';
import { ImportPhysicalCountItemPopupComponent } from '../import-physical-count-item-popup/import-physical-count-item-popup.component';
import { PermissionName } from '../../../shared/common/auth/permission-name.component';

@Component({
    selector: 'app-fill-in',
    templateUrl: './fill-in.component.html',
    styleUrls: ['./fill-in.component.css'],
    animations: [appModuleAnimation()]
})
export class FillInPhysicalCountComponent extends AppComponentBase implements OnInit {
    loading: boolean;
    @ViewChild('itemCombo') itemCombo: ItemComboComponent;
    isSubmitted: boolean = false;
    saving: boolean = false;
    itemList: Array<any>;
    errorList: Array<string> = [];
    date: Date = new Date();
    lockDate: Date = new Date();
    locationId: number;
    disableItem: boolean = false;
    classId: string;
    locationItemFilter: Array<number> = [];
    itemObj: any;
    itemIds: string[];
    propertyList: GetListPropertyFilter[] = [];
    status: string;
    qty: number = 1;
    model: PhysicalCountDetailOutput;
    modelEdit: UpdatePhysicalCountInput;
    @ViewChild('location') locationCombo: LocationComboComponent;
    locationData: LocationCustomDto[] = [];
    inventoryInputFilter: GetInventoryInput;
    isAutoSequence: boolean = false;
    disableDisplayCombo: boolean;

    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    lockInput : GetListFindLockInput = new GetListFindLockInput();
    itemListsLock : GetListLockOutput[];
    isConfirm: boolean = false;
    isValidate : boolean = false;

    canImportExcel: boolean = this.permission.isGranted(PermissionName.tenant.inventory.physical.importExcel);
    canSyncInventory: boolean = this.permission.isGranted(PermissionName.tenant.inventory.physical.syncInventory);
    canClose: boolean = this.permission.isGranted(PermissionName.tenant.inventory.physical.close);
    canSeePrice: boolean = this.permission.isGranted(PermissionName.tenant.inventory.physical.seePrice);

    columnSetting: PhysicalCountSettingDto;

    constructor(injector: Injector,
        private _route: ActivatedRoute,
        private _reportService: ReportServiceProxy,
        private _physicalCountService: PhysicalCountServiceProxy,
        private _lockService: LockServiceProxy,
        private titleService: Title,
        private modalService: BsModalService
    ) {
        super(injector);
        this.titleService.setTitle(this.l("UpdatePhysicalCount") + this.corarlApp);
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
        this.modelEdit.isConfirm = this.isConfirm;
        this.modelEdit.permissionLockId = event;
        this.isSubmitted = true;
        if (form.valid && this.classId
            && this.locationId
            && this.itemList.length > 0
        ) {
            this.save(form);
        } else {
            this.scrollTop();
        }
    }  

    confirm(params: any) {  
        //validate lock     
        if(this.itemListsLock){
            for(let lock of this.itemListsLock){
                let lockDate = moment(new Date(lock.lockDate.year(), lock.lockDate.month(), lock.lockDate.date(), 0, 0, 0));
                let orderDate = moment(this.date);
                let days = orderDate.diff(lockDate,"days");
                let oldDate = moment(params.date);
                let olddays = oldDate.diff(lockDate, "days");
                
                let checks = lock.permissionLocks == undefined ? undefined :
                    lock.permissionLocks.filter(s =>
                        s.lockAction == 2 &&
                        s.transactionNo == this.model.physicalCountNo
                    );

                if ((days <= 0 || olddays <= 0) && (checks != undefined && checks.length)) {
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
        this.inventoryInputFilter = new GetInventoryInput();
        let checkerAutoNo = this.appSession.tenant.autoSequenceDetail.find(x => {
            return x.documentTypeNumber == 18; 
        });
        if ((checkerAutoNo != null || checkerAutoNo != undefined) && checkerAutoNo.customFormat == false) {
            this.isAutoSequence = true;
        }
        this.itemList = new Array<PhysicalItemList>();
        this.modelEdit = new UpdatePhysicalCountInput();
        this.model = new PhysicalCountDetailOutput();
        this.getDetail();
    }

    updateStatus(status) {
        this.model.status = status;
    }

    getDetail(): void {
        this.loading = true;
        let id = this._route.snapshot.params['id'];

        this.modelEdit.id = id;
        this._physicalCountService.getDetail(id)
            .pipe(finalize(() => this.loading = false))
            .subscribe((result) => {
                this.mapGetDetail(result);
            });
    }    

    mapGetDetail(result) {

        this.disableDisplayCombo = true;
        this.model = result;
        this.date = this.toLocalDate(result.physicalCountDate);
        this.lockDate = this.toLocalDate(result.physicalCountDate);
        this.status = result.status == 2 ? this.l("Publish") : this.l("Draft");
        this.classId = String(result.classId);
        this.locationId = result.locationId;
        if (result.itemFilter) this.itemIds = result.itemFilter.map(i => i.id);

        this.itemList = [];

        result.items.map(x => {

            this.itemList.push(x);
        });

        this.locationData = [
            new LocationCustomDto({
                value: result.locationId,
                label: result.location.locationName
            })
        ];
        if (this.locationCombo) this.locationCombo.addLocation(this.locationData);
    }


    getSelectedItemChange(params) {
        this.itemObj = params.obj;
    }

    
    private save(form): void {
        this.saving = true;
       
        this.mapModel();

        this._physicalCountService.update(this.modelEdit)
            .pipe(finalize(() => this.saving = false))
            .subscribe((result) => {
                
                if (result) this.mapGetDetail(result);

                this.notify.info(this.l('SavedSuccessfully'));
            });
    }

    mapModel() {
 
        this.modelEdit.classId = Number(this.classId);
        this.modelEdit.locationId = Number(this.locationId);
        this.modelEdit.physicalCountDate = moment(this.toUTCDate(this.date));
        this.modelEdit.dateCompare = moment(this.toUTCDate(this.lockDate));
        this.modelEdit.physicalCountNo = this.model.physicalCountNo;
        this.modelEdit.reference = this.model.reference;
        this.modelEdit.memo = this.model.memo;
        this.modelEdit.status = this.model.status == 1 ? UpdatePhysicalCountInputStatus._1 : UpdatePhysicalCountInputStatus._2;
        this.modelEdit.itemIds = this.itemIds;
        this.modelEdit.itemIssueId = this.model.itemIssueId;
        this.modelEdit.itemReceiptId = this.model.itemReceiptId;

        this.modelEdit.physicalCountItems = this.itemList.map((x, i) => {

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
                itemIssueItemId: x.itemIssueItemId,
                itemReceiptItemId: x.itemReceiptItemId,
            });
            return obj;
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

    onSubmit(form: NgForm, bool: boolean) {
        this.isSubmitted = true;
      
        if ( form.valid && this.model.items.length > 0
        ) {
            this.confirm(this.model);
            if (this.isValidate == false) {
                if (bool) {
                    this.saveAndAdjust(form);
                }
                else {
                    this.save(form);
                }
            }
        } else {
            this.scrollTop();
        }
    }

    private saveAndAdjust(form): void {
        this.saving = true;

        this.mapModel();

        this._physicalCountService.updateAndClose(this.modelEdit)
            .pipe(finalize(() => this.saving = false))
            .subscribe((result) => {

                if (result) this.mapGetDetail(result);

                this.notify.info(this.l('SavedSuccessfully'));
               
            });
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

    syncStock(): void {
        this.loading = true;

        let input = new CalculatePhysicalCountInput();
        input.date = moment(this.date);
        input.locationId = this.locationId;
        input.itemIds = this.itemIds;
        input.exceptIds = [];
        if (this.model.itemIssueId) input.exceptIds.push(this.model.itemIssueId);
        if (this.model.itemReceiptId) input.exceptIds.push(this.model.itemReceiptId);

        this._physicalCountService.calculateStockBalance(input)
            .pipe(finalize(() => this.loading = false))
            .subscribe(x => {
                if(!this.itemList)  this.itemList = [];
                x.map(t => {
                    let item = this.itemList.find(f => f.itemId == t.itemId && f.lotId == t.lotId && (!t.batchNoId || t.batchNoId == f.batchNoId));
                    if (item) {
                        item.itemName = t.itemName;
                        item.itemCode = t.itemCode;
                        item.trackSerial = t.trackSerial;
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

    importExcel() {
        let modalRef = this.modalService.show(
            ImportPhysicalCountItemPopupComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-lg',
                initialState: {
                    id: this.model.id,
                },
                ignoreBackdropClick: true,
            }
        );

        modalRef.content.modalSave.subscribe((list: CreateOrUpdatePhysicalItemInput[]) => {
            if (list && list.length) {
                list.map(t => {
                    let item = this.itemList.find(f => f.itemId == t.itemId && f.lotId == t.lotId && (!t.batchNoId || t.batchNoId == f.batchNoId));
                    if (item) {
                        item.description = t.description;
                        item.countQty = t.countQty;
                        item.diffQty = t.diffQty;
                        item.unitCost = t.unitCost;
                    }
                });
            }
        });
    }

    
}
