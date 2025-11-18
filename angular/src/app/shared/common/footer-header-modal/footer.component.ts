import {
    Component, ElementRef, ViewChild,
    Injector, Input, Output, EventEmitter
} from '@angular/core';

import { AppComponentBase } from '@shared/common/app-component-base';

@Component({
    selector: 'footer-save',
    template: `<div class="flex justify-content-between flex-wrap gap-2">
        <button type="button" [disabled]="saving"  [ngClass]="{ 'sm-min-200': !isCreate && !isShowSaveButton}"  class="btn btn-default sm-grow-1 bottom " (click)="close()">
            {{l("Cancel")}}
        </button>
        <div *ngIf="isUpdate && isShowSaveButton" class="sm-grow-1 flex justify-content-between  flex-wrap">
            <button type="button"
                    *ngIf="showClosePhysicalCount"
                    [buttonBusy]="saving"
                    [busyText]="l('SavingWithThreeDot')"
                    (click)="onSubmitClosePhysicalCount()"
                    class="btn btn-primary sm-grow-1"
                    [disabled]="saving">
                <i class="fa fa-save"></i>
                {{l("ClosePhysicalCount")}}
            </button>
            <button type="button"                    
                    [buttonBusy]="saving"
                    [busyText]="l('SavingWithThreeDot')"
                    (click)="onSubmitSaveClose()"
                    class="btn btn-primary blue sm-grow-1"
                    [disabled]="saving">
                <i class="fa fa-save"></i>
                <span>{{l("Save")}}</span>
            </button>
            <button type="button" class="btn btn-primary"(click)="onReset()" *ngIf="isReset">{{l("ClearDefaultValue")}}</button>
            <button type="button"
                    *ngIf="showButtonPrint"
                    [buttonBusy]="saving"
                    (click)="onSubmitSavePrint()"
                    class="btn btn-primary sm-grow-1"
                    [disabled]="saving">
                <i class="fa fa-print"></i>
                {{l("SaveAndPrint")}}
            </button>
            
        </div>
        <div *ngIf="isCreate && isShowSaveButton" class="sm-grow-1 flex justify-content-between  flex-wrap" style="gap: 1px">
            <button class="btn btn-success sm-grow-1"
                    type="button"
                    style="margin-left:5px"
                    (click)="onSubmitSavePrintBarcode()"
                    *ngIf="showButtonPrintBarcode"
                    [buttonBusy]="saving"             
                    [disabled]="saving">
                    <i class="fa fa-print"></i>
                    {{l("PrintBarcode")}}
            </button>
            <button class="btn btn-primary sm-grow-1"
                    type="button"
                    (click)="onSubmitSaveClose()"
                    [buttonBusy]="saving"
                    [busyText]="l('SavingWithThreeDot')"
                    [disabled]="saving">
                <i class="fa fa-save"></i>
                {{l("SaveClose")}}
            </button>
          
            <button type="button"
                    [buttonBusy]="saving"
                    (click)="onSubmitSaveNew()"
                    [busyText]="l('SavingWithThreeDot')"
                    class="btn btn-primary sm-grow-1"
                    [disabled]="saving">
                <i class="fa fa-save"></i>
                {{l("SaveNew")}}
            </button>
            <button type="button"
                    *ngIf="showButtonPrint"
                    [buttonBusy]="saving"
                    [busyText]="l('SavingWithThreeDot')"
                    (click)="onSubmitSavePrint()"
                    class="btn btn-primary sm-grow-1"
                    [disabled]="saving">
                <i class="fa fa-print"></i>
                {{l("SaveAndPrint")}}
            </button>
        </div>
    </div>`
})
export class FooterSaveComponent extends AppComponentBase {

    @ViewChild('footerModal') taxComboboxElement: ElementRef;
    @Output() saveNew: EventEmitter<boolean> = new EventEmitter<boolean>();
    @Output() saveClose: EventEmitter<boolean> = new EventEmitter<boolean>();
    @Output() savePrint: EventEmitter<boolean> = new EventEmitter<boolean>();
    @Output() saveClosePhysicalCount: EventEmitter<boolean> = new EventEmitter<boolean>();
    @Output() savePrintBarcode: EventEmitter<boolean> = new EventEmitter<boolean>();
    @Output() cancel: EventEmitter<any> = new EventEmitter<any>();
    @Input() isCreate: boolean = false;
    @Input() isUpdate: boolean = false;
    @Input() isShowSaveButton: boolean = true;
    @Input() saving: boolean;
    @Input() showButtonPrint: boolean;
    @Input() showClosePhysicalCount: boolean;
    @Input() showButtonPrintBarcode: boolean;
    @Output() reset: EventEmitter<any> = new EventEmitter<any>();
    @Input() isReset: boolean = false;
    constructor(injector: Injector) {
        super(injector)
    }

    public close(): void {
        //this.cancel.emit();
        this.backToPrevious();
    }

    public onSubmitSaveClose(): void {
        this.saveClose.emit();
    }

    public onSubmitSaveNew(): void {
        this.saveNew.emit();
    }
    public onSubmitClosePhysicalCount(): void {
        this.saveClosePhysicalCount.emit();
    }
    public onSubmitSavePrint(): void {
        this.savePrint.emit();
    }
    public onSubmitSavePrintBarcode(): void {
        this.savePrintBarcode.emit();
    }
    public onReset(): void {
        this.reset.emit();
    }

}

