import { Component, ViewChild, Injector, Output, EventEmitter, ElementRef, OnInit, Input } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap';

import { VendorTypeServiceProxy, CreateVendorTypeInput, UpdateVendorTypeInput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { NgForm } from '@angular/forms';
import { finalize } from 'rxjs/operators';

@Component({
    selector: 'edit-vendor-type-modal',
    templateUrl: './edit-vendor-type-modal.component.html',   
})
export class EditVendorTypeModalComponent extends AppComponentBase implements OnInit{


    @ViewChild('nameInput') nameInput: ElementRef;
    @ViewChild('editVendorTypeModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    parentLocation: boolean = false;
    active: boolean = false;
    saving: boolean = false;
    id: number;
    phoneNumberError: boolean = true;   
    isSubmitted: boolean = false;
    model: CreateVendorTypeInput;
    modelEdit: UpdateVendorTypeInput;
    constructor(
        injector: Injector,
        private _vendorTypeService: VendorTypeServiceProxy
    ) {
        super(injector);
    }

    public ngOnInit() {
        this.modelEdit = new UpdateVendorTypeInput();
        this.model = new CreateVendorTypeInput();
    }

    public show(params: any) {
        this.active = true;
        this.id = params.id;
        this.model.vendorTypeName = params.vendorTypeName;       
        this.modal.show();
    }

    public onShown(): void {
       // $(this.nameInput.nativeElement).focus();
    }

    private save(form, bool: boolean): void {
        this.saving = true;

        this.modelEdit.vendorTypeName = this.model.vendorTypeName;
        this.modelEdit.id = this.id;
        this._vendorTypeService.update(this.modelEdit)
            .pipe(finalize(() => this.saving = false))
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.modalSave.emit(null);
                if (bool) {
                    this.reset(form);
                } else {
                    this.close(form);
                }
            });
    }

    close(form: NgForm): void {
        this.active = false;
        this.modal.hide();
        this.reset(form);
    }

    onSubmit(form: NgForm, bool: boolean) {
        this.isSubmitted = true;
        if (form.valid) {
            this.save(form, bool);
        }
    }

    private reset(form: NgForm) {
        form.reset();
        this.model = new CreateVendorTypeInput();
        this.isSubmitted = false;
        this.parentLocation = false;
    }

}
